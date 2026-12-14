xquery version "3.1";

(:~
 : Swaradhyayan - Dashboard module REST API (per-user).
 :
 : Everything about the student - name, streak, practice time, course/lesson
 : percentages, recent raagas - is computed from the signed-in user's real
 : progress (see progress.xqm). Only the "recommended" raaga cards still come
 : from the static dashboard.xml document.
 :
 : Endpoint:
 :   GET /dashboard   dashboard summary for the signed-in user (401 when signed out)
 :)
module namespace dash = "http://swaradhyayan.local/dashboard";

import module namespace lib = "http://swaradhyayan.local/lib" at "lib.xqm";
import module namespace usr = "http://swaradhyayan.local/users" at "users.xqm";
import module namespace prog = "http://swaradhyayan.local/progress" at "progress.xqm";
import module namespace db = "http://basex.org/modules/db";

declare namespace rest = "http://exquery.org/ns/restxq";
declare namespace output = "http://www.w3.org/2010/xslt-xquery-serialization";

declare %private function dash:doc() as element(dashboard) {
  db:get($lib:DB, "dashboard.xml")/dashboard
};

declare %private function dash:level($percent as xs:integer) as xs:string {
  if ($percent lt 25) then "Beginner"
  else if ($percent lt 70) then "Intermediate"
  else "Advanced"
};

declare %private function dash:time-stat($seconds as xs:integer) as map(*) {
  if ($seconds lt 3600) then
    map { "value": string(xs:integer(round($seconds div 60))), "unit": "min" }
  else
    map { "value": string(round($seconds div 360) div 10), "unit": "hrs" }
};

declare
  %rest:path("/dashboard")
  %rest:GET
  %rest:cookie-param("sw_session", "{$token}")
  %output:method("json")
function dash:get-dashboard($token as xs:string?) as item()+ {
  let $u := usr:user-for-token($token)
  return
    if (empty($u)) then usr:unauthorized()
    else
      let $p := prog:full($u)
      let $o := $p?overall
      let $sessions := $p?sessions?*
      let $t := dash:time-stat($o?seconds)
      return map {
        "student": map {
          "name": string($u/name),
          "role": "Student",
          "level": dash:level($o?percent),
          "joined": substring(string($u/@created), 1, 10)
        },
        "overall": $o,
        "stats": array {
          map { "id": "streak", "label": "Practice Streak", "value": string($o?streak), "unit": if ($o?streak = 1) then "day" else "days", "icon": "🔥" },
          map { "id": "lessons", "label": "Lessons Completed", "value": $o?completed || " / " || $o?total, "unit": "", "icon": "🎼" },
          map { "id": "time", "label": "Practice Time", "value": $t?value, "unit": $t?unit, "icon": "⏱️" },
          map { "id": "sessions", "label": "Sessions Finished", "value": $o?sessionsComplete || " / " || $o?sessionCount, "unit": "", "icon": "✅" }
        },
        "courses": array {
          for $s in $sessions
          return map {
            "id": $s?sessionId,
            "title": $s?title,
            "instructor": "Guided Riyaaz · " || $s?raag,
            "progress": $s?percent,
            "completed": $s?completed,
            "total": $s?total,
            "nextLesson": if (exists($s?nextExercise)) then $s?nextExercise?title else "All lessons complete 🎉"
          }
        },
        "assignments": array {
          for $s in $sessions
          return map {
            "id": $s?sessionId,
            "title": "Finish " || $s?title,
            "course": $s?completed || " of " || $s?total || " lessons done",
            "due": "",
            "status": if ($s?isComplete) then "Completed" else "Pending"
          }
        },
        "recentRaagas": array {
          for $s in $sessions
          where $s?lastActivity != "" and exists(lib:raaga-by-id($s?sessionId))
          order by $s?lastActivity descending
          return map:merge((
            lib:raaga-summary-by-id($s?sessionId),
            map { "lastPracticed": substring($s?lastActivity, 1, 10) }
          ))
        },
        "recommended": array {
          for $i in dash:doc()/recommended/item
          return map:merge((
            lib:raaga-summary-by-id(string($i/@id)),
            map { "reason": string($i/@reason) }
          ))
        }
      }
};
