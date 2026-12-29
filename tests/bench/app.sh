#!/bin/bash
# usage: bash app.sh <screen> <command> ...   (play.txt lists the commands)
node -e 'const a=process.argv.slice(1);const h=require("http");const r=h.request({port:+(process.env.PORT||9300),method:"POST"},s=>s.pipe(process.stdout));r.on("error",e=>console.log("The screens are down:",e.message));r.end(JSON.stringify(a))' -- "$@"
