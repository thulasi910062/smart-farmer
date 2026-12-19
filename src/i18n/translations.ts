import { AppLanguage } from '../types';

export const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  en: {
    brand: 'Smart Farmer',
    tagline: 'Farm Smart. Trade Direct. Build Trust.',
    navHome: 'Home',
    navAbout: 'About',
    navGuide: 'Farming Guide',
    navMarketplace: 'Marketplace',
    navContact: 'Contact',
    login: 'Login',
    register: 'Register',
    dashboard: 'Dashboard',
    logout: 'Logout',
    heroTitle: 'Grow Better. Earn Better.',
    heroSubtitle:
      'Smart guidance for farmers. Direct connections to buyers. Better opportunities for agriculture.',
    getStarted: 'Get Started',
    exploreMarketplace: 'Explore Marketplace',
    openGuide: 'Open 20-Stage Guide',
    demoNotice:
      'Preview mode active: Sample records are labeled as Demo Data. Live Gemini AI and Open-Meteo weather work directly when configured; Firebase Auth & Firestore connect after project setup.',
    howItWorksTitle: 'How Smart Farmer Works',
    howItWorksSub: 'Four clear steps from planning your soil to selling directly to verified buyers.',
    aboutTitle: 'Built for Real Agricultural Communities',
    aboutText:
      'Smart Farmer connects cultivation knowledge with fair, direct crop trading. Designed with clear Telugu and English workflows, large readable buttons, and cautious AI advisory so farmers can make informed decisions without guesswork.',
    contactTitle: 'Contact Us',
    contactSub: 'Questions about onboarding, partnerships, or local support? Reach out to our team.',
    sendMessage: 'Send Message',
    farmerRole: 'Farmer',
    buyerRole: 'Buyer',
    adminRole: 'Administrator',
    voiceTitle: 'Voice Assistant',
    askQuestion: 'Ask a farming or marketplace question...',
    listen: 'Speak',
    stopListening: 'Stop',
    readAloud: 'Read Aloud',
    fairPriceCalc: 'Fair-Price Comparison Calculator',
    disclaimerShort:
      'AI insights and crop estimates are guidance only — never guaranteed yields or profits. Consult your local agricultural officer or KVK before major decisions.',
  },
  te: {
    brand: 'స్మార్ట్ ఫార్మర్',
    tagline: 'తెలివిగా సాగు. నేరుగా వ్యాపారం. నమ్మకాన్ని నిర్మించండి.',
    navHome: 'హోమ్',
    navAbout: 'మా గురించి',
    navGuide: 'సాగు మార్గదర్శి',
    navMarketplace: 'మార్కెట్‌ప్లేస్',
    navContact: 'సంప్రదించండి',
    login: 'లాగిన్',
    register: 'నమోదు',
    dashboard: 'డ్యాష్‌బోర్డ్',
    logout: 'లాగ్‌అవుట్',
    heroTitle: 'బాగా పండించండి. మెరుగ్గా సంపాదించండి.',
    heroSubtitle:
      'రైతులకు తెలివైన మార్గదర్శకత్వం. కొనుగోలుదారులతో నేరుగా అనుసంధానం. వ్యవసాయానికి మెరుగైన అవకాశాలు.',
    getStarted: 'ప్రారంభించండి',
    exploreMarketplace: 'మార్కెట్‌ప్లేస్ చూడండి',
    openGuide: '20 దశల మార్గదర్శి',
    demoNotice:
      'ప్రివ్యూ మోడ్: నమూనా డేటా స్పష్టంగా Demo Data గా గుర్తించబడింది. Gemini AI మరియు Open-Meteo వాతావరణం ప్రత్యక్షంగా పనిచేస్తాయి.',
    howItWorksTitle: 'స్మార్ట్ ఫార్మర్ ఎలా పనిచేస్తుంది',
    howItWorksSub: 'భూమి తయారీ నుండి నేరుగా అమ్మకం వరకు నాలుగు సులభ దశలు.',
    aboutTitle: 'రైతుల కోసం నిర్మించిన వేదిక',
    aboutText:
      'స్మార్ట్ ఫార్మర్ పంట సాగు జ్ఞానాన్ని మరియు నేరుగా పంట అమ్మకాల నమ్మకాన్ని కలుపుతుంది. తెలుగు మరియు ఇంగ్లీష్ భాషలలో సులభంగా ఉపయోగించే విధంగా రూపొందించబడింది.',
    contactTitle: 'మమ్మల్ని సంప్రదించండి',
    contactSub: 'నమోదు లేదా సహాయం కోసం మీ సందేశాన్ని పంపండి.',
    sendMessage: 'సందేశం పంపండి',
    farmerRole: 'రైతు',
    buyerRole: 'కొనుగోలుదారు',
    adminRole: 'అడ్మినిస్ట్రేటర్',
    voiceTitle: 'వాయిస్ అసిస్టెంట్',
    askQuestion: 'పంట లేదా మార్కెట్ గురించి అడగండి...',
    listen: 'మాట్లాడండి',
    stopListening: 'ఆపండి',
    readAloud: 'చదివి వినిపించు',
    fairPriceCalc: 'న్యాయమైన ధర పోలిక కాలిక్యులేటర్',
    disclaimerShort:
      'AI సూచనలు మార్గదర్శకత్వం మాత్రమే — దిగుబడి లేదా లాభాల హామీ కాదు. ముఖ్య నిర్ణయాలకు ముందు స్థానిక వ్యవసాయ అధికారిని సంప్రదించండి.',
  },
};

export function useT(lang: AppLanguage) {
  return (key: string): string => TRANSLATIONS[lang][key] ?? TRANSLATIONS.en[key] ?? key;
}
