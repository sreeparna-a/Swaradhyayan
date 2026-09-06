xquery version "3.1";

(:~
 : Swaradhyayan - Raaga Knowledge Module REST API
 : Runs as a BaseX RESTXQ module. All data comes from the "swaradhyayan"
 : database, which holds data/raagas.xml (see deploy instructions).
 :
 : Endpoints:
 :   GET /raagas                     list / filter / search raagas
 :   GET /raagas/{id}                full detail for one raaga
 :   GET /raagas/{id}/similar        resolved similar-raaga cards
 :   GET /meta/filters                distinct values for the filter dropdowns
 :)
module namespace api = "http://swaradhyayan.local/api";

import module namespace db = "http://basex.org/modules/db";

declare namespace rest = "http://exquery.org/ns/restxq";
declare namespace output = "http://www.w3.org/2010/xslt-xquery-serialization";

declare %private variable $api:DB := "swaradhyayan";

(: ---------- helpers ---------- :)

declare %private function api:root() as element(raagas) {
  db:get($api:DB)/raagas
};

declare %private function api:by-id($id as xs:string) as element(raaga)? {
  api:root()/raaga[@id = $id]
};

(: short "card" shape, used in list results and similar-raaga cards :)
declare %private function api:summary($r as element(raaga)) as map(*) {
  map {
    "id": string($r/@id),
    "name": string($r/name),
    "thaat": string($r/thaat),
    "jati": string($r/jati),
    "aroh": string($r/aroh),
    "avroh": string($r/avroh),
    "vadi": string($r/vadi),
    "samvadi": string($r/samvadi),
    "timeOfPerformance": string($r/timeOfPerformance),
    "rasa": string($r/rasa),
    "difficulty": string($r/difficulty),
    "notesUsed": string($r/notesUsed),
    "signatureNote": string($r/signatureNote)
  }
};

(: full detail shape for a single raaga page :)
declare %private function api:detail($r as element(raaga)) as map(*) {
  map {
    "id": string($r/@id),
    "name": string($r/name),
    "thaat": string($r/thaat),
    "jati": string($r/jati),
    "aroh": string($r/aroh),
    "avroh": string($r/avroh),
    "vadi": string($r/vadi),
    "samvadi": string($r/samvadi),
    "pakad": string($r/pakad),
    "chalan": string($r/chalan),
    "nyasSwar": string($r/nyasSwar),
    "varjitSwar": string($r/varjitSwar),
    "timeOfPerformance": string($r/timeOfPerformance),
    "season": string($r/season),
    "rasa": string($r/rasa),
    "difficulty": string($r/difficulty),
    "notesUsed": string($r/notesUsed),
    "practiceFriendly": string($r/practiceFriendly),
    "signatureNote": string($r/signatureNote),
    "compositions": array {
      for $c in $r/compositions/composition
      return map {
        "title": string($c/title),
        "type": string($c/type),
        "taal": string($c/taal),
        "source": string($c/source),
        "swarNotation": string($c/swarNotation)
      }
    },
    "similarRaagas": array {
      for $s in $r/similarRaagas/similar
      let $target := api:by-id(string($s/@id))
      return map {
        "id": string($s/@id),
        "name": if ($target) then string($target/name) else string($s/@id),
        "relation": string($s/@relation)
      }
    },
    "learningTips": array {
      for $t in $r/learningTips/tip return string($t)
    },
    "guruQuote": map {
      "text": string($r/guruQuote),
      "author": string($r/guruQuote/@author)
    }
  }
};

(: ---------- endpoints ---------- :)

declare %private function api:matches-time($top as xs:string, $filter as xs:string) as xs:boolean {
  if ($filter = "") then true()
  else
    let $norm := lower-case(replace($top, "–", "-"))
    let $f := lower-case(replace($filter, "–", "-"))
    return
      if ($f = "early-morning" or contains($f, "early") or contains($f, "4 am")) then
        (contains($norm, "early") or contains($norm, "4 am"))
      else if ($f = "morning" or $f = "6 am - 9 am" or (contains($f, "6 am") and contains($f, "9 am"))) then
        (contains($norm, "6 am - 9 am") or (contains($norm, "morning") and not(contains($norm, "early")) and not(contains($norm, "late")) and not(contains($norm, "9 am - 12 pm"))))
      else if ($f = "late-morning" or contains($f, "late morning") or (contains($f, "9 am") and contains($f, "12 pm"))) then
        (contains($norm, "9 am - 12 pm") or contains($norm, "late morning"))
      else if ($f = "sunset" or contains($f, "sunset") or contains($f, "twilight") or contains($f, "dusk") or contains($f, "sandhi") or contains($f, "5 pm")) then
        (contains($norm, "sunset") or contains($norm, "twilight") or contains($norm, "dusk") or contains($norm, "5 pm"))
      else if ($f = "evening" or (contains($f, "6 pm") and contains($f, "9 pm"))) then
        (contains($norm, "6 pm - 9 pm") or contains($norm, "evening"))
      else if ($f = "night" or (contains($f, "9 pm") and contains($f, "12 am"))) then
        contains($norm, "9 pm - 12 am")
      else if ($f = "midnight" or $f = "late-night" or contains($f, "midnight") or (contains($f, "12 am") and contains($f, "3 am")) or contains($f, "late night")) then
        (contains($norm, "12 am - 3 am") or contains($norm, "midnight") or contains($norm, "late night"))
      else
        contains($norm, $f)
};

declare %private function api:matches-mood($rasa as xs:string, $filter as xs:string) as xs:boolean {
  if ($filter = "") then true()
  else
    let $norm := lower-case($rasa)
    let $f := lower-case($filter)
    return
      if ($f = "devotional" or contains($f, "devotion") or contains($f, "bhakti")) then
        (contains($norm, "devotion") or contains($norm, "bhakti") or contains($norm, "farewell"))
      else if ($f = "peaceful" or contains($f, "peace") or contains($f, "seren") or contains($f, "calm") or contains($f, "shanta")) then
        (contains($norm, "peace") or contains($norm, "seren") or contains($norm, "calm") or contains($norm, "contentment"))
      else if ($f = "joyful" or contains($f, "joy") or contains($f, "bright") or contains($f, "energetic") or contains($f, "festive")) then
        (contains($norm, "joy") or contains($norm, "bright") or contains($norm, "energetic") or contains($norm, "festive"))
      else if ($f = "romantic" or contains($f, "romance") or contains($f, "shringar") or contains($f, "longing")) then
        (contains($norm, "romantic") or contains($norm, "romance") or contains($norm, "shringar") or contains($norm, "longing"))
      else if ($f = "pathos" or contains($f, "pathos") or contains($f, "melanchol") or contains($f, "karuna") or contains($f, "renunciation") or contains($f, "solitude")) then
        (contains($norm, "pathos") or contains($norm, "melanchol") or contains($norm, "karuna") or contains($norm, "renunciation") or contains($norm, "solitude"))
      else if ($f = "meditative" or contains($f, "meditative") or contains($f, "contemplat") or contains($f, "gambhir") or contains($f, "tension") or contains($f, "serious")) then
        (contains($norm, "meditative") or contains($norm, "contemplat") or contains($norm, "serious") or contains($norm, "gravity") or contains($norm, "tension"))
      else if ($f = "majestic" or contains($f, "majest") or contains($f, "grandeur") or contains($f, "heroic") or contains($f, "royal") or contains($f, "veer")) then
        (contains($norm, "majest") or contains($norm, "grandeur") or contains($norm, "heroic") or contains($norm, "royal") or contains($norm, "awe"))
      else
        contains($norm, $f)
};

declare %private function api:matches-difficulty($diff as xs:string, $filter as xs:string) as xs:boolean {
  if ($filter = "") then true()
  else
    let $norm := lower-case($diff)
    let $f := lower-case($filter)
    return
      if ($f = "beginner" or contains($f, "beginner")) then contains($norm, "beginner")
      else if ($f = "intermediate" or contains($f, "intermediate")) then contains($norm, "intermediate")
      else if ($f = "advanced" or contains($f, "advanced")) then contains($norm, "advanced")
      else contains($norm, $f)
};

declare
  %rest:path("/raagas")
  %rest:GET
  %rest:query-param("q", "{$q}", "")
  %rest:query-param("thaat", "{$thaat}", "")
  %rest:query-param("time", "{$time}", "")
  %rest:query-param("mood", "{$mood}", "")
  %rest:query-param("difficulty", "{$difficulty}", "")
  %output:method("json")
function api:list-raagas(
  $q as xs:string, $thaat as xs:string, $time as xs:string,
  $mood as xs:string, $difficulty as xs:string
) as map(*) {
  let $results :=
    for $r in api:root()/raaga
    where ($q = "" or contains(lower-case($r/name), lower-case($q)))
      and ($thaat = "" or lower-case($r/thaat) = lower-case($thaat))
      and api:matches-time($r/timeOfPerformance, $time)
      and api:matches-mood($r/rasa, $mood)
      and api:matches-difficulty($r/difficulty, $difficulty)
    return api:summary($r)
  return map {
    "count": count($results),
    "results": array { $results }
  }
};

declare
  %rest:path("/raagas/{$id}")
  %rest:GET
  %output:method("json")
function api:get-raaga($id as xs:string) as item() {
  let $r := api:by-id($id)
  return
    if ($r) then api:detail($r)
    else (
      web:response-header(map { "status": 404, "message": "Not Found" }),
      map { "error": "No raaga found with id '" || $id || "'" }
    )
};

declare
  %rest:path("/raagas/{$id}/similar")
  %rest:GET
  %output:method("json")
function api:similar-raagas($id as xs:string) as item() {
  let $r := api:by-id($id)
  return
    if ($r) then
      map {
        "results": array {
          for $s in $r/similarRaagas/similar
          let $target := api:by-id(string($s/@id))
          let $base := if ($target) then api:summary($target) else map { "id": string($s/@id), "name": string($s/@id) }
          return map:merge(($base, map { "relation": string($s/@relation) }))
        }
      }
    else (
      web:response-header(map { "status": 404, "message": "Not Found" }),
      map { "error": "No raaga found with id '" || $id || "'" }
    )
};

declare
  %rest:path("/meta/filters")
  %rest:GET
  %output:method("json")
function api:filters() as map(*) {
  map {
    "thaats": array { distinct-values(api:root()/raaga/thaat) },
    "times": array { distinct-values(api:root()/raaga/timeOfPerformance) },
    "difficulties": array { distinct-values(api:root()/raaga/difficulty) }
  }
};
