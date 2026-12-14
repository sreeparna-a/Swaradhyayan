xquery version "3.1";

(:~
 : Swaradhyayan - user accounts: shared helpers.
 :
 : Accounts live in their own database ("swaradhyayan_users", documents users.xml
 : and tokens.xml) so the content database can be rebuilt without losing users.
 :
 : Security notes
 :  - Passwords are never stored. We store a random per-user salt and an iterated
 :    HMAC-SHA256 key-stretch (see usr:stretch). BaseX has no bcrypt/PBKDF2, so this
 :    is the strongest portable option in pure XQuery; the iteration count is stored
 :    per user so it can be raised later.
 :  - The browser gets a random 244-bit token in an HttpOnly, SameSite=Lax cookie.
 :    Only the SHA-256 of the token is stored server-side (tokens.xml), so a database
 :    leak does not leak usable sessions.
 :)
module namespace usr = "http://swaradhyayan.local/users";

import module namespace db = "http://basex.org/modules/db";
import module namespace crypto = "http://expath.org/ns/crypto";
import module namespace request = "http://exquery.org/ns/request";

declare namespace rest = "http://exquery.org/ns/restxq";
declare namespace http = "http://expath.org/ns/http-client";

declare variable $usr:DB := "swaradhyayan_users";
declare variable $usr:COOKIE := "sw_session";
declare variable $usr:ITER := 30000;
declare variable $usr:SESSION-DAYS := 14;
declare variable $usr:MAX-FAILS := 8;
declare variable $usr:LOCK-MINUTES := 15;

(: ---------- storage ---------- :)

declare function usr:root() as element(users) {
  db:get($usr:DB, "users.xml")/users
};

declare function usr:tokens() as element(tokens) {
  db:get($usr:DB, "tokens.xml")/tokens
};

declare function usr:by-email($email as xs:string) as element(user)? {
  usr:root()/user[email = $email]
};

(: ---------- time ---------- :)

declare function usr:now() as xs:dateTime {
  adjust-dateTime-to-timezone(current-dateTime(), xs:dayTimeDuration("PT0S"))
};

declare function usr:today() as xs:string {
  format-date(xs:date(usr:now()), "[Y0001]-[M01]-[D01]")
};

(: ---------- request body (works whether BaseX hands us a map, a string or parsed-JSON XML) ---------- :)

declare function usr:in($body as item()?, $key as xs:string) as xs:string {
  typeswitch ($body)
    case map(*) return
      if (map:contains($body, $key)) then string($body($key)) else ""
    case xs:string return
      let $m := try { parse-json($body) } catch * { map {} }
      return if ($m instance of map(*) and map:contains($m, $key)) then string($m($key)) else ""
    case document-node() return string(($body//*[local-name() = $key])[1])
    case element() return string(($body/descendant-or-self::*[local-name() = $key])[1])
    default return ""
};

(: ---------- crypto ---------- :)

declare function usr:random-hex() as xs:string {
  lower-case(replace(random:uuid() || random:uuid(), "-", ""))
};

declare function usr:stretch($password as xs:string, $salt as xs:string, $iterations as xs:integer) as xs:string {
  string(
    fold-left(
      1 to $iterations,
      xs:hexBinary(convert:string-to-hex($salt)),
      function($acc as xs:hexBinary, $i as xs:integer) as xs:hexBinary {
        xs:hexBinary(xs:base64Binary(crypto:hmac($acc, $password, "sha256", "base64")))
      }
    )
  )
};

declare function usr:token-hash($token as xs:string) as xs:string {
  string(xs:hexBinary(hash:sha256($token)))
};

(: ---------- who is calling? ---------- :)

declare function usr:user-for-token($token as xs:string?) as element(user)? {
  if (empty($token) or $token = "") then ()
  else
    let $h := usr:token-hash($token)
    let $s := usr:tokens()/s[@h = $h][xs:dateTime(@expires) > usr:now()]
    where exists($s)
    return usr:root()/user[@id = $s[1]/@uid]
};

declare function usr:public($u as element(user)) as map(*) {
  map {
    "id": string($u/@id),
    "name": string($u/name),
    "email": string($u/email),
    "joined": substring(string($u/@created), 1, 10)
  }
};

(: ---------- responses ---------- :)

declare function usr:secure-flag() as xs:string {
  if (request:header("X-Forwarded-Proto") = "https") then "; Secure" else ""
};

declare function usr:cookie($token as xs:string) as element(http:header) {
  <http:header name="Set-Cookie"
    value="{$usr:COOKIE}={$token}; Path=/; HttpOnly; SameSite=Lax; Max-Age={$usr:SESSION-DAYS * 86400}{usr:secure-flag()}"/>
};

declare function usr:clear-cookie() as element(http:header) {
  <http:header name="Set-Cookie"
    value="{$usr:COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0{usr:secure-flag()}"/>
};

declare function usr:status($code as xs:integer, $headers as element(http:header)*) as element(rest:response) {
  <rest:response>
    <http:response status="{$code}">{ $headers }</http:response>
  </rest:response>
};

declare function usr:fail($code as xs:integer, $message as xs:string) as item()+ {
  usr:status($code, ()),
  map { "error": $message }
};

declare function usr:unauthorized() as item()+ {
  usr:fail(401, "Please sign in to continue.")
};
