import test from "node:test"
import assert from "node:assert/strict"
import {choose,readGithub} from "../lib/github.ts"

const now=Date.parse("2026-01-01")
const repo=(name,changes={})=>({name,private:false,fork:false,archived:false,size:10,description:null,html_url:`https://github.com/sam/${name}`,homepage:"",language:"Go",topics:[],stargazers_count:0,
  created_at:"2020-01-01T00:00:00Z",updated_at:"2025-12-01T00:00:00Z",pushed_at:"2025-12-01T00:00:00Z",...changes})
const user={login:"Sam",type:"User",name:"Sam",bio:null,avatar_url:"https://avatars.githubusercontent.com/u/1",blog:"",location:null,email:null,public_repos:150}

/** Answers like GitHub and remembers what was asked. */
function github(t,answer){
  const asked=[]
  t.mock.method(globalThis,"fetch",async(url,options)=>{asked.push({url,options});const [status,body]=answer(url);return new Response(JSON.stringify(body),{status})})
  t.mock.method(console,"error",()=>{})
  return asked
}

test("Private repositories, forks, empty ones and the profile README are never shown",()=>{
  const names=choose([repo("mine"),repo("secret",{private:true}),repo("copied",{fork:true}),repo("empty",{size:0}),repo("SAM")],"sam",now).map(item=>item.name)
  assert.deepEqual(names,["mine"])
})

test("Used, described and recent work comes first, and the list stays short",()=>{
  const old=repo("old",{pushed_at:"2016-01-01T00:00:00Z"}),fresh=repo("fresh"),described=repo("described",{description:"Says what it does"}),used=repo("used",{stargazers_count:40})
  assert.deepEqual(choose([old,fresh,described,used],"sam",now).map(item=>item.name),["used","described","fresh","old"])
  assert.equal(choose(Array.from({length:40},(_,index)=>repo("r"+index)),"sam",now).length,12)
  assert.equal(choose([repo("mine")],"sam",now)[0].homepage,null)
})

test("Every page of repositories is read, from public addresses only",async t=>{
  process.env.GITHUB_TOKEN="test-token"
  t.after(()=>{delete process.env.GITHUB_TOKEN})
  const asked=github(t,url=>[200,url.includes("/repos")?[repo("page"+new URL(url).searchParams.get("page"))]:user])
  const person=await readGithub("sam")
  assert.deepEqual(person.repos.map(item=>item.name),["page1","page2"])
  assert.equal(person.profile.website,null)
  // /user/repos would return the token owner's private work.
  assert.ok(asked.every(({url})=>url.startsWith("https://api.github.com/users/sam")))
})

test("A missing person and a busy GitHub are told apart",async t=>{
  let status=404
  const asked=github(t,()=>[status,{}])
  assert.equal(await readGithub("nobody"),"missing")
  status=403
  assert.equal(await readGithub("sam"),"busy")
  const before=asked.length
  assert.equal(await readGithub("../user"),"missing")
  assert.equal(asked.length,before)
})

test("A portfolio is not shown with half of its projects missing",async t=>{
  github(t,url=>url.includes("page=2")?[502,{}]:url.includes("/repos")?[200,[repo("one")]]:[200,user])
  assert.equal(await readGithub("sam"),"busy")
})
