export function writePreferenceBatch(storage:Pick<Storage,'getItem'|'setItem'|'removeItem'>, values:Record<string,string>){
  const previous=new Map<string,string|null>();
  try {
    for(const [key,value] of Object.entries(values)){
      const old=storage.getItem(key);
      if(old===value)continue;
      storage.setItem(key,value);
      previous.set(key,old);
    }
  } catch {
    let incomplete=false;
    for(const [key,value] of [...previous].reverse()){
      try {
        if(value===null)storage.removeItem(key);
        else storage.setItem(key,value);
      } catch {incomplete=true;}
    }
    throw Error(incomplete?'Some changes could not be reversed. Check storage and reload Vade.':'Could not save preferences. Check available storage.');
  }
}
