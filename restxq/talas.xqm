xquery version "3.1";

(:~
 : Swaradhyayan - Tala Library Module REST API
 : Runs as a BaseX RESTXQ module backed by data/talas.xml in the "swaradhyayan" database.
 :
 : Endpoints:
 :   GET /talas                list / filter / search / sort talas
 :   GET /talas/{id}           full detail for one tala
 :   GET /talas/stats          dynamically calculated statistics
 :   GET /talas/featured       featured tala of the week
 :   GET /talas/meta/filters   distinct filter options
 :)
module namespace talas = "http://swaradhyayan.local/talas";

import module namespace db = "http://basex.org/modules/db";

declare namespace rest = "http://exquery.org/ns/restxq";
declare namespace output = "http://www.w3.org/2010/xslt-xquery-serialization";

declare %private variable $talas:DB := "swaradhyayan";

declare %private function talas:root() as element(talas) {
  db:get($talas:DB)/talas
};

declare %private function talas:by-id($id as xs:string) as element(tala)? {
  talas:root()/tala[@id = $id]
};

declare %private function talas:ints($csv as xs:string) as array(*) {
  array {
    for $s in tokenize(normalize-space($csv), ",")
    where $s != ""
    return xs:integer($s)
  }
};

declare %private function talas:summary($t as element(tala)) as map(*) {
  map {
    "id": string($t/@id),
    "name": string($t/name),
    "devanagari": string($t/devanagari),
    "tradition": string($t/@tradition),
    "difficulty": string($t/@difficulty),
    "category": string($t/@category),
    "popularity": xs:integer($t/@popularity),
    "added": string($t/@added),
    "hasAudio": string($t/@hasAudio) = "true",
    "matras": xs:integer($t/matras),
    "vibhagCount": xs:integer($t/vibhagCount),
    "structure": string($t/structure),
    "sam": xs:integer($t/sam),
    "talis": talas:ints(string($t/talis)),
    "khalis": talas:ints(string($t/khalis)),
    "defaultBpm": xs:integer($t/defaultBpm),
    "summary": string($t/summary),
    "theka": string($t/variations/variation[@id = "basic"])
  }
};

declare %private function talas:detail($t as element(tala)) as map(*) {
  map:merge((
    talas:summary($t),
    map {
      "altNames": string($t/altNames),
      "history": string($t/history),
      "significance": string($t/significance),
      "applications": string($t/applications),
      "characteristics": string($t/characteristics),
      "taliKhaliNote": string($t/taliKhaliNote),
      "mistakes": string($t/mistakes),
      "practiceTips": string($t/practiceTips),
      "concepts": string($t/concepts),
      "vibhags": array {
        for $v in $t/vibhags/vibhag
        return map {
          "index": xs:integer($v/@index),
          "label": string($v/@label),
          "sign": string($v/@sign),
          "start": xs:integer($v/@start),
          "count": xs:integer($v/@count),
          "bols": array { tokenize(string($v/bols), ",") },
          "devBols": array { tokenize(string($v/devBols), ",") }
        }
      },
      "variations": array {
        for $var in $t/variations/variation
        return map {
          "id": string($var/@id),
          "name": string($var/@name),
          "factor": xs:integer($var/@factor),
          "verified": string($var/@verified) = "true",
          "text": string($var)
        }
      }
    }
  ))
};

declare
  %rest:path("/talas")
  %rest:GET
  %rest:query-param("q", "{$q}", "")
  %rest:query-param("difficulty", "{$difficulty}", "")
  %rest:query-param("tradition", "{$tradition}", "")
  %rest:query-param("matras", "{$matras}", "")
  %rest:query-param("vibhags", "{$vibhags}", "")
  %rest:query-param("audio", "{$audio}", "")
  %rest:query-param("sort", "{$sort}", "popular")
  %output:method("json")
function talas:list(
  $q as xs:string, $difficulty as xs:string, $tradition as xs:string,
  $matras as xs:string, $vibhags as xs:string, $audio as xs:string,
  $sort as xs:string
) as map(*) {
  let $ql := lower-case($q)
  let $items :=
    for $t in talas:root()/tala
    where ($ql = "" or contains(lower-case(string-join(($t/name, $t/altNames, $t/matras, $t/characteristics, $t/applications, $t/vibhags/vibhag/bols), " ")), $ql))
      and ($difficulty = "" or lower-case($t/@difficulty) = lower-case($difficulty))
      and ($tradition = "" or lower-case($t/@tradition) = lower-case($tradition))
      and ($matras = "" or string($t/matras) = $matras)
      and ($vibhags = "" or string($t/vibhagCount) = $vibhags)
      and ($audio = "" or ($audio = "true" and $t/@hasAudio = "true"))
    order by
      if ($sort = "name") then string($t/name)
      else if ($sort = "recent") then string($t/@added)
      else ()
      descending
    return talas:summary($t)
  return map {
    "count": count($items),
    "featured": string(talas:root()/@featured),
    "results": array { $items }
  }
};

declare
  %rest:path("/talas/stats")
  %rest:GET
  %output:method("json")
function talas:stats() as map(*) {
  let $all := talas:root()/tala
  return map {
    "totalTalas": count($all),
    "totalMatras": sum(for $t in $all return xs:integer($t/matras)),
    "beginner": count($all[@difficulty = "Beginner"]),
    "intermediate": count($all[@difficulty = "Intermediate"]),
    "advanced": count($all[@difficulty = "Advanced"]),
    "withAudio": count($all[@hasAudio = "true"])
  }
};

declare
  %rest:path("/talas/featured")
  %rest:GET
  %output:method("json")
function talas:featured() as item() {
  let $id := string(talas:root()/@featured)
  let $t := talas:by-id($id)
  return
    if ($t) then talas:detail($t)
    else map { "error": "No featured tala configured" }
};

declare
  %rest:path("/talas/{$id}")
  %rest:GET
  %output:method("json")
function talas:get($id as xs:string) as item() {
  let $t := talas:by-id($id)
  return
    if ($t) then talas:detail($t)
    else (
      web:response-header(map { "status": 404, "message": "Not Found" }),
      map { "error": "No tala found with id '" || $id || "'" }
    )
};
