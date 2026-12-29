const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..');let executable=path.join(root,'runtime','electron.exe');
if(!fs.existsSync(executable)){try{executable=require('electron');}catch{console.error('No Electron runtime found. Use the packaged HIVE.exe, or run npm install before npm start.');process.exit(1);}}
const child=spawn(executable,[root],{stdio:'inherit',windowsHide:false});child.on('error',e=>{console.error(e.message);process.exitCode=1;});child.on('exit',code=>process.exitCode=code||0);
