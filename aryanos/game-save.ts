import {useEffect,useRef,useState} from "react";
import {safe,useOS} from "./session";

let database:Promise<IDBDatabase>|undefined;
function storage(){
  return database??=new Promise((resolve,reject)=>{
    const request=indexedDB.open("aryanos-arcade",1);
    request.onupgradeneeded=()=>request.result.createObjectStore("games");
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
    request.onblocked=()=>reject(Error("Storage busy"));
  });
}
function warn(){useOS.setState({warning:"Arcade save unavailable. This game is session only."})}

export function useGameSave<State>(id:string,initial:()=>State){
  const [state,setState]=useState(initial);
  const latest=useRef(state), original=useRef(state), ready=useRef(false);
  latest.current=state;
  useEffect(()=>{
    if(safe)return;
    let live=true;
    let db:IDBDatabase|undefined;
    let previous:State|undefined;
    const flush=()=>{
      if(!db||!ready.current||previous===latest.current)return;
      try{
        const tx=db.transaction("games","readwrite");
        tx.onabort=warn;
        tx.objectStore("games").put({version:1,state:latest.current},id);
        previous=latest.current;
      }catch{warn()}
    };
    storage().then(conn=>{
      if(!live)return;
      db=conn;
      const request=db.transaction("games").objectStore("games").get(id);
      request.onerror=warn;
      request.onsuccess=()=>{
        if(!live)return;
        const saved=request.result;
        if(saved?.version===1&&saved.state&&typeof saved.state==="object"&&latest.current===original.current){
          latest.current=saved.state;
          setState(saved.state);
        }
        ready.current=true;
      };
    }).catch(warn);
    const interval=setInterval(flush,750);
    window.addEventListener("pagehide",flush);
    return ()=>{flush();live=false;clearInterval(interval);window.removeEventListener("pagehide",flush)};
  },[id]);
  return [state,setState] as const;
}

