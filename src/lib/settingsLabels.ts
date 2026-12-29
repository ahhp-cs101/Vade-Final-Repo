const labels:Record<string,string>={
  en:'English',vertical:'Continuous vertical',horizontal:'Horizontal pages',spread:'Two-page spread',
  today:'Dashboard',remember:'Last used',latn:'123',ltr:'Left to right',
  '12h':'12-hour','24h':'24-hour',iso:'ISO 8601 (UTC)',eink:'E-Ink','eink-dark':'E-Ink dark',
  sans:'Sans serif',global:'Match app theme',system:'Device default',last:'Last screen',auto:'Automatic',
  eng:'English',
  manual:'Manual',scheduled:'Scheduled',square:'Square',standard:'Standard',round:'Round',
  library:'Library',notebook:'Notebook',review:'Review',
  off:'Off',light:'Light',dark:'Dark',medium:'Medium',strong:'Strong',short:'Short',long:'Long',
  saturday:'Saturday',sunday:'Sunday',monday:'Monday',
  serif:'Serif',monospace:'Monospace',
  reflow:'Reflow text',paper:'Paper',night:'Night',portrait:'Portrait',landscape:'Landscape',
  amber:'Amber',rose:'Rose',sage:'Sage',slate:'Slate',violet:'Violet',peach:'Peach',
  all:'All',textbooks:'Textbooks',notes:'Notes',annotations:'Annotations',cards:'Flashcards',
  fast:'Fast',balanced:'Balanced',high:'High',low:'Low',
  edit:'Edit',read:'Read',split:'Split view',automatic:'Automatic',compact:'Compact',comfortable:'Comfortable',
  spacious:'Spacious',soft:'Soft',deep:'Deep',
};
export function choiceLabel(value:string){
  return labels[value]??value;
}
