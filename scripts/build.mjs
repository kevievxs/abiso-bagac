import {cp,mkdir,writeFile} from "node:fs/promises";
const root=new URL("../",import.meta.url);
const out=new URL("_site/",root);
await mkdir(new URL("data/",out),{recursive:true});
for(const name of ["index.html","project.html","assets","data/snapshot.js","data/snapshot.json","data/site-config.js"]) await cp(new URL(name,root),new URL(name,out),{recursive:true});
if (/^[\w.-]+\/[\w.-]+$/.test(process.env.GITHUB_REPOSITORY || "")) {
  await writeFile(new URL("data/site-config.js",out),
    "globalThis.ABISO_CONFIG = "+JSON.stringify({repositoryUrl:"https://github.com/"+process.env.GITHUB_REPOSITORY})+";\n");
}
console.log("Static site built in _site/");
