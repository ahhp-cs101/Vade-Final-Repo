import type {Field} from './settings';

const labels:Record<string,string>={
  en:'English',ar:'العربية',vertical:'Continuous vertical',horizontal:'Horizontal pages',spread:'Two-page spread',
  today:'Dashboard',remember:'Last used',arab:'١٢٣',latn:'123',ltr:'Left to right',rtl:'Right to left',
  '12h':'12-hour','24h':'24-hour',iso:'ISO 8601 (UTC)',eink:'E-Ink','eink-dark':'E-Ink dark',
  sans:'Sans serif',global:'Match app theme',system:'Device default',last:'Last screen',auto:'Automatic',
  eng:'English',ara:'العربية','ara+eng':'Arabic + English',
};
const arabic:Record<string,string>={
  manual:'يدوي',system:'حسب الجهاز',scheduled:'مجدول',square:'مربعة',standard:'قياسية',round:'مستديرة',
  today:'لوحة اليوم',library:'المكتبة',notebook:'دفتر الملاحظات',review:'المراجعة',last:'آخر شاشة',
  off:'إيقاف',light:'فاتح',dark:'داكن',medium:'متوسط',strong:'قوي',short:'قصير',long:'طويل',
  '12h':'١٢ ساعة','24h':'٢٤ ساعة',saturday:'السبت',sunday:'الأحد',monday:'الاثنين',
  serif:'بزوائد',sans:'بلا زوائد',monospace:'ثابت العرض',remember:'آخر وضع',vertical:'تمرير عمودي متصل',
  horizontal:'صفحات أفقية',reflow:'إعادة تدفق النص',spread:'صفحتان متقابلتان',global:'اتّباع مظهر التطبيق',
  paper:'ورقي',night:'ليلي',eink:'حبر إلكتروني','eink-dark':'حبر إلكتروني داكن',auto:'تلقائي',portrait:'عمودي',
  landscape:'أفقي',ltr:'من اليسار إلى اليمين',rtl:'من اليمين إلى اليسار',amber:'كهرماني',rose:'وردي',
  sage:'أخضر',slate:'رمادي',violet:'بنفسجي',peach:'خوخي',all:'الكل',textbooks:'الكتب',notes:'الملاحظات',
  annotations:'التعليقات',cards:'البطاقات',fast:'سريع',balanced:'متوازن',high:'مرتفع',low:'منخفض',
  edit:'التحرير',read:'القراءة',split:'عرض مقسّم',automatic:'تلقائي',compact:'مضغوط',comfortable:'مريح',
  spacious:'واسع',eng:'الإنجليزية','ara+eng':'العربية والإنجليزية',
};
export function choiceLabel(value:string,ar:boolean,field?:Field){
  if(ar&&field==='haptics'&&value==='light')return 'خفيف';
  return (ar?arabic[value]:undefined)??labels[value]??value;
}
