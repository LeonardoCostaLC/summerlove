import process from "node:process"; import console from "node:console";

import {PGlite} from '@electric-sql/pglite'
import {pgcrypto} from '@electric-sql/pglite/contrib/pgcrypto'
import {readFileSync,readdirSync,existsSync} from 'node:fs'
const root=process.argv[2]
const files=dir=>existsSync(root+'/'+dir)?readdirSync(root+'/'+dir).filter(f=>f.endsWith('.sql')).sort().map(f=>dir+'/'+f):[]
const sql=f=>readFileSync(root+'/'+f,'utf8')
const db=new PGlite({extensions:{pgcrypto}})
try {
await db.exec(`
create role anon; create role authenticated;
create schema auth; grant usage on schema auth to authenticated,anon;
create schema storage; grant usage on schema storage to authenticated,anon;
create table storage.buckets(id text primary key,name text not null,public boolean not null,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text not null,name text not null);
alter table storage.objects enable row level security;
grant select,insert,update,delete on storage.objects to authenticated,anon;
create function storage.foldername(text) returns text[] language sql immutable as $$ select (string_to_array($1,'/'))[1:array_length(string_to_array($1,'/'),1)-1] $$;
create table auth.users(id uuid primary key,instance_id uuid,aud text,role text,email text,encrypted_password text,email_confirmed_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
create function auth.jwt() returns jsonb language sql stable as $$ select current_setting('request.jwt.claims', true)::jsonb $$;
create function plan(int) returns int language sql as $$select $1$$;
create function finish() returns text language sql as $$select 'ok'::text$$;
create function "is"(anyelement,anyelement,text) returns text language plpgsql as $$begin if $1 is distinct from $2 then raise exception '% expected % got %',$3,$2,$1; end if; return $3; end$$;
create function throws_ok(text,text,text,text) returns text language plpgsql as $$begin begin execute $1; exception when others then if sqlstate=$2 and ($3 is null or sqlerrm=$3) then return $4; end if; raise; end; raise exception 'Expected error % for %',$2,$4; end$$;
create function lives_ok(text,text) returns text language plpgsql as $$begin execute $1; if not found then null; end if; return $2; end$$;
`)
for(const f of files('migrations')){await db.exec(sql(f));console.log(f,'OK')}
await db.exec('begin;');await db.exec(sql('seed.sql'))
const counts=(await db.query('select (select count(*) from summerlove_categorias) categorias,(select count(*) from summerlove_produtos) produtos,(select count(*) from summerlove_variacoes) variacoes')).rows[0]
console.log('seed',counts)
if(Object.values(counts).some(x=>Number(x)<1))throw Error('Empty seed')
await db.exec('rollback;')
for (const f of files('tests')){
 const rows=(await db.exec(sql(f))).flatMap(r=>r.rows)
 const n=rows.filter(r=>'is' in r||'throws_ok' in r||'lives_ok' in r).length
 if(!n||n!==rows.find(r=>'plan' in r)?.plan)throw Error('Plan mismatch '+n)
 console.log(f,n,'assertions OK')
}
}catch(e){console.error(e.message,e.detail,e.where,e.position);process.exitCode=1}finally{await db.close()}
