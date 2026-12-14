xquery version "3.1";

(:~
 : Swaradhyayan - Authentication REST API.
 :
 : Endpoints (all JSON):
 :   POST /auth/signup    { name, email, password }   -> 201 { user }  + session cookie
 :   POST /auth/signin    { email, password }         -> 200 { user }  + session cookie
 :   POST /auth/signout                               -> 200 { ok }    + cookie cleared
 :   GET  /auth/me                                    -> 200 { user } | 401
 :)
module namespace auth = "http://swaradhyayan.local/auth";

import module namespace usr = "http://swaradhyayan.local/users" at "users.xqm";
import module namespace db = "http://basex.org/modules/db";

declare namespace rest = "http://exquery.org/ns/restxq";
declare namespace http = "http://expath.org/ns/http-client";
declare namespace output = "http://www.w3.org/2010/xslt-xquery-serialization";
declare namespace update = "http://basex.org/modules/update";

(: new session token node for a user, plus the cookie that carries it :)
declare %private function auth:new-session($uid as xs:string) as map(*) {
  let $token := usr:random-hex()
  return map {
    "token": $token,
    "node": <s h="{usr:token-hash($token)}" uid="{$uid}"
               created="{usr:now()}"
               expires="{usr:now() + xs:dayTimeDuration('P' || $usr:SESSION-DAYS || 'D')}"/>
  }
};

declare %private function auth:valid-email($e as xs:string) as xs:boolean {
  matches($e, "^[^@\s]+@[^@\s]+\.[^@\s]{2,}$") and string-length($e) le 254
};

(: ---------- sign up ---------- :)

declare
  %updating
  %rest:path("/auth/signup")
  %rest:POST("{$body}")
  %rest:consumes("application/json")
  %output:method("json")
function auth:signup($body as item()?) {
  let $name := normalize-space(usr:in($body, "name"))
  let $email := lower-case(normalize-space(usr:in($body, "email")))
  let $password := usr:in($body, "password")
  let $error :=
    if (string-length($name) lt 2 or string-length($name) gt 60) then
      "Please enter your name (2 to 60 characters)."
    else if (not(auth:valid-email($email))) then
      "Please enter a valid email address."
    else if (string-length($password) lt 8) then
      "Your password needs at least 8 characters."
    else if (string-length($password) gt 128) then
      "Your password is too long (128 characters at most)."
    else if (exists(usr:by-email($email))) then
      "An account with this email already exists. Try signing in instead."
    else ()
  return
    if (exists($error)) then
      update:output(usr:fail(if (contains($error, "already exists")) then 409 else 400, $error))
    else
      let $id := "u_" || substring(usr:random-hex(), 1, 12)
      let $salt := usr:random-hex()
      let $sess := auth:new-session($id)
      let $user :=
        <user id="{$id}" created="{usr:now()}" fails="0" lockUntil="">
          <name>{ $name }</name>
          <email>{ $email }</email>
          <salt>{ $salt }</salt>
          <iter>{ $usr:ITER }</iter>
          <hash>{ usr:stretch($password, $salt, $usr:ITER) }</hash>
          <progress><days/></progress>
        </user>
      return (
        insert node $user into usr:root(),
        delete node usr:tokens()/s[xs:dateTime(@expires) lt usr:now()],
        insert node $sess?node into usr:tokens(),
        update:output((
          usr:status(201, usr:cookie($sess?token)),
          map { "user": usr:public($user) }
        ))
      )
};

(: ---------- sign in ---------- :)

declare
  %updating
  %rest:path("/auth/signin")
  %rest:POST("{$body}")
  %rest:consumes("application/json")
  %output:method("json")
function auth:signin($body as item()?) {
  let $email := lower-case(normalize-space(usr:in($body, "email")))
  let $password := usr:in($body, "password")
  let $u := if ($email = "") then () else usr:by-email($email)
  (: always run the stretch, so unknown emails cost the same time as wrong passwords :)
  let $calc := usr:stretch(
    $password,
    if ($u) then string($u/salt) else "no-such-user-salt",
    if ($u) then xs:integer($u/iter) else $usr:ITER
  )
  let $locked := exists($u) and string($u/@lockUntil) != "" and xs:dateTime($u/@lockUntil) gt usr:now()
  return
    if ($locked) then
      update:output(usr:fail(429, "Too many attempts. Please wait a few minutes and try again."))
    else if (exists($u) and $calc = string($u/hash)) then
      let $sess := auth:new-session(string($u/@id))
      return (
        replace value of node $u/@fails with 0,
        replace value of node $u/@lockUntil with "",
        delete node usr:tokens()/s[xs:dateTime(@expires) lt usr:now()],
        insert node $sess?node into usr:tokens(),
        update:output((
          usr:status(200, usr:cookie($sess?token)),
          map { "user": usr:public($u) }
        ))
      )
    else (
      if (exists($u)) then
        let $n := xs:integer($u/@fails) + 1
        return (
          replace value of node $u/@fails with (if ($n ge $usr:MAX-FAILS) then 0 else $n),
          if ($n ge $usr:MAX-FAILS) then
            replace value of node $u/@lockUntil
              with string(usr:now() + xs:dayTimeDuration("PT" || $usr:LOCK-MINUTES || "M"))
          else ()
        )
      else (),
      update:output(usr:fail(401, "That email and password don't match."))
    )
};

(: ---------- sign out ---------- :)

declare
  %updating
  %rest:path("/auth/signout")
  %rest:POST
  %rest:cookie-param("sw_session", "{$token}")
  %output:method("json")
function auth:signout($token as xs:string?) {
  (
    if (exists($token) and $token != "") then
      delete node usr:tokens()/s[@h = usr:token-hash($token)]
    else (),
    update:output((usr:status(200, usr:clear-cookie()), map { "ok": true() }))
  )
};

(: ---------- who am I ---------- :)

declare
  %rest:path("/auth/me")
  %rest:GET
  %rest:cookie-param("sw_session", "{$token}")
  %output:method("json")
function auth:me($token as xs:string?) as item()+ {
  let $u := usr:user-for-token($token)
  return
    if (empty($u)) then usr:unauthorized()
    else map { "user": usr:public($u) }
};
