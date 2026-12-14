xquery version "3.1";

(:~
 : Swaradhyayan - practice sessions + per-user progress.
 :
 : The guided riyaaz sessions (data/sessions.xml, document "sessions.xml" of the
 : "swaradhyayan" database) are the catalog. Every <exercise> is one lesson. A user
 : marks lessons complete; progress is stored on the user (users.xml) and every
 : percentage shown anywhere in the app is computed here from those records.
 :
 : Endpoints (JSON):
 :   GET  /sessions                     full session catalog (public)
 :   GET  /sessions/{id}                one session (public)
 :   GET  /progress                     the signed-in user's progress   (401 if signed out)
 :   POST /progress/complete            { sessionId, exerciseId, completed:true|false }
 :   POST /progress/time                { sessionId, seconds }          (practice time)
 :)
module namespace prog = "http://swaradhyayan.local/progress";

import module namespace usr = "http://swaradhyayan.local/users" at "users.xqm";
import module namespace lib = "http://swaradhyayan.local/lib" at "lib.xqm";
import module namespace db = "http://basex.org/modules/db";

declare namespace rest = "http://exquery.org/ns/restxq";
declare namespace http = "http://expath.org/ns/http-client";
declare namespace output = "http://www.w3.org/2010/xslt-xquery-serialization";
declare namespace update = "http://basex.org/modules/update";

(: ====================================================================== :)
(: CATALOG                                                                :)
(: ====================================================================== :)

declare function prog:catalog() as element(sessions) {
  db:get($lib:DB, "sessions.xml")/sessions
};

declare function prog:session($id as xs:string) as element(session)? {
  prog:catalog()/session[@id = $id]
};

declare %private function prog:exercise-map($e as element(exercise)) as map(*) {
  map:merge((
    map {
      "id": string($e/@id),
      "type": string($e/@type),
      "title": string($e/title),
      "instruction": string($e/instruction),
      "swara": string($e/swara),
      "swaraRoman": string($e/swaraRoman),
      "tip": string($e/tip)
    },
    for $a in ($e/@beats, $e/@repeat)
    return map { local-name($a): number($a) },
    if ($e/sequence) then map { "sequence": array { $e/sequence/s/string() } } else ()
  ))
};

declare function prog:session-map($s as element(session)) as map(*) {
  map {
    "id": string($s/@id),
    "title": string($s/@title),
    "raag": string($s/@raag),
    "duration": number($s/@duration),
    "bpm": number($s/@bpm),
    "taal": string($s/@taal),
    "difficulty": string($s/@difficulty),
    "color": string($s/@color),
    "lessonCount": count($s//exercise),
    "phases": array {
      for $p in $s/phase
      return map {
        "name": string($p/@name),
        "duration": number($p/@duration),
        "exercises": array { for $e in $p/exercise return prog:exercise-map($e) }
      }
    }
  }
};

declare
  %rest:path("/sessions")
  %rest:GET
  %output:method("json")
function prog:list-sessions() as map(*) {
  map { "sessions": array { for $s in prog:catalog()/session return prog:session-map($s) } }
};

declare
  %rest:path("/sessions/{$id}")
  %rest:GET
  %output:method("json")
function prog:get-session($id as xs:string) as item()+ {
  let $s := prog:session($id)
  return
    if (empty($s)) then usr:fail(404, "No such session.")
    else prog:session-map($s)
};

(: ====================================================================== :)
(: PROGRESS MATH (pure functions: they never touch the database)           :)
(: ====================================================================== :)

declare %private function prog:percent($n as xs:integer, $total as xs:integer) as xs:integer {
  if ($total le 0) then 0
  else if ($n ge $total) then 100
  else xs:integer(min((99, round(100 * $n div $total))))
};

declare %private function prog:run($days as xs:date*, $d as xs:date) as xs:integer {
  if ($d = $days) then 1 + prog:run($days, $d - xs:dayTimeDuration("P1D")) else 0
};

(: consecutive practice days ending today (or yesterday, so a streak is not lost until a day is missed) :)
declare %private function prog:streak($u as element(user)) as xs:integer {
  let $days := distinct-values($u/progress/days/d/string()) ! xs:date(.)
  let $today := xs:date(usr:today())
  let $start :=
    if ($today = $days) then $today
    else if ($today - xs:dayTimeDuration("P1D") = $days) then $today - xs:dayTimeDuration("P1D")
    else ()
  return if (empty($start)) then 0 else prog:run($days, $start)
};

declare function prog:session-summary($u as element(user), $s as element(session)) as map(*) {
  let $sid := string($s/@id)
  let $all := $s//exercise
  let $done := distinct-values($u/progress/done[@sid = $sid][@ex = $all/@id]/@ex/string())
  let $total := count($all)
  let $n := count($done)
  let $next := ($all[not(@id = $done)])[1]
  let $seconds := sum($u/progress/time[@sid = $sid]/@seconds/number())
  let $last := max((
    $u/progress/done[@sid = $sid]/@at ! xs:dateTime(.),
    $u/progress/time[@sid = $sid]/@last[. != ""] ! xs:dateTime(.)
  ))
  return map {
    "sessionId": $sid,
    "title": string($s/@title),
    "raag": string($s/@raag),
    "color": string($s/@color),
    "total": $total,
    "completed": $n,
    "percent": prog:percent($n, $total),
    "isComplete": $n = $total and $total gt 0,
    "completedIds": array { $done },
    "seconds": xs:integer($seconds),
    "lastActivity": if (exists($last)) then string($last) else (),
    "nextExercise": if (exists($next)) then map { "id": string($next/@id), "title": string($next/title) } else ()
  }
};

declare function prog:activity($u as element(user)) as array(*) {
  array {
    for $d in $u/progress/done
    order by xs:dateTime($d/@at) descending
    count $i
    where $i le 12
    let $s := prog:session(string($d/@sid))
    let $e := $s//exercise[@id = $d/@ex]
    where exists($e)
    return map {
      "type": "lesson",
      "sessionId": string($d/@sid),
      "sessionTitle": string($s/@title),
      "raag": string($s/@raag),
      "exerciseId": string($d/@ex),
      "exerciseTitle": string($e/title),
      "at": string($d/@at)
    }
  }
};

(: everything the Progress, Courses and Dashboard pages need, for one user :)
declare function prog:full($u as element(user)) as map(*) {
  let $sessions := for $s in prog:catalog()/session return prog:session-summary($u, $s)
  let $total := sum($sessions ! .?total)
  let $done := sum($sessions ! .?completed)
  let $secs := sum($sessions ! .?seconds)
  let $last := max($sessions ! .?lastActivity[. != ""] ! xs:dateTime(.))
  return map {
    "user": usr:public($u),
    "overall": map {
      "total": xs:integer($total),
      "completed": xs:integer($done),
      "percent": prog:percent(xs:integer($done), xs:integer($total)),
      "seconds": xs:integer($secs),
      "streak": prog:streak($u),
      "activeDays": count(distinct-values($u/progress/days/d/string())),
      "sessionsComplete": count($sessions[?isComplete]),
      "sessionCount": count($sessions),
      "lastActivity": if (exists($last)) then string($last) else ()
    },
    "sessions": array { $sessions },
    "activity": prog:activity($u)
  }
};

(: ====================================================================== :)
(: PURE "WHAT THE USER LOOKS LIKE AFTER THIS CHANGE" FUNCTIONS             :)
(: Used both to write to the database and to build the response, so the   :)
(: UI always gets back exactly what was saved.                             :)
(: ====================================================================== :)

declare %private function prog:with-day($c as element(user)) as element(user) {
  copy $x := $c
  modify (
    if (empty($x/progress/days)) then insert node <days/> into $x/progress else (),
    if (empty($x/progress/days/d[. = usr:today()])) then insert node <d>{ usr:today() }</d> into $x/progress/days else ()
  )
  return $x
};

declare function prog:apply-complete($u as element(user), $sid as xs:string, $eid as xs:string, $want as xs:boolean) as element(user) {
  if ($want) then
    prog:with-day(
      copy $x := $u
      modify (
        if (empty($x/progress)) then insert node <progress><days/></progress> into $x else (),
        if (empty($x/progress/done[@sid = $sid][@ex = $eid]))
        then insert node <done sid="{$sid}" ex="{$eid}" at="{usr:now()}"/> into $x/progress
        else ()
      )
      return $x
    )
  else
    copy $x := $u
    modify delete node $x/progress/done[@sid = $sid][@ex = $eid]
    return $x
};

declare function prog:apply-time($u as element(user), $sid as xs:string, $secs as xs:integer) as element(user) {
  prog:with-day(
    copy $x := $u
    modify (
      if (empty($x/progress)) then insert node <progress><days/></progress> into $x else (),
      if (exists($x/progress/time[@sid = $sid])) then (
        replace value of node $x/progress/time[@sid = $sid]/@seconds with xs:integer($x/progress/time[@sid = $sid]/@seconds) + $secs,
        replace value of node $x/progress/time[@sid = $sid]/@last with string(usr:now())
      ) else
        insert node <time sid="{$sid}" seconds="{$secs}" last="{usr:now()}"/> into $x/progress
    )
    return $x
  )
};

(: ====================================================================== :)
(: ENDPOINTS                                                              :)
(: ====================================================================== :)

declare
  %rest:path("/progress")
  %rest:GET
  %rest:cookie-param("sw_session", "{$token}")
  %output:method("json")
function prog:get-progress($token as xs:string?) as item()+ {
  let $u := usr:user-for-token($token)
  return if (empty($u)) then usr:unauthorized() else prog:full($u)
};

declare
  %updating
  %rest:path("/progress/complete")
  %rest:POST("{$body}")
  %rest:consumes("application/json")
  %rest:cookie-param("sw_session", "{$token}")
  %output:method("json")
function prog:complete($body as item()?, $token as xs:string?) {
  let $u := usr:user-for-token($token)
  return
    if (empty($u)) then update:output(usr:unauthorized())
    else
      let $sid := usr:in($body, "sessionId")
      let $eid := usr:in($body, "exerciseId")
      let $want := lower-case(usr:in($body, "completed")) != "false"
      let $ok := exists(prog:session($sid)//exercise[@id = $eid])
      return
        if (not($ok)) then update:output(usr:fail(400, "Unknown session or lesson."))
        else
          let $new := prog:apply-complete($u, $sid, $eid, $want)
          return (
            replace node $u with $new,
            update:output(map:merge((
              prog:full($new),
              map { "changed": map { "sessionId": $sid, "exerciseId": $eid, "completed": $want } }
            )))
          )
};

declare
  %updating
  %rest:path("/progress/time")
  %rest:POST("{$body}")
  %rest:consumes("application/json")
  %rest:cookie-param("sw_session", "{$token}")
  %output:method("json")
function prog:add-time($body as item()?, $token as xs:string?) {
  let $u := usr:user-for-token($token)
  return
    if (empty($u)) then update:output(usr:unauthorized())
    else
      let $sid := usr:in($body, "sessionId")
      let $secs := try { xs:integer(round(number(usr:in($body, "seconds")))) } catch * { 0 }
      return
        if (empty(prog:session($sid)) or $secs lt 1 or $secs gt 14400)
        then update:output(usr:fail(400, "Invalid practice time."))
        else
          let $new := prog:apply-time($u, $sid, $secs)
          return (
            replace node $u with $new,
            update:output(prog:full($new))
          )
};
