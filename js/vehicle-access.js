// Explicit release lists, independent of which builders happen to be imported.
// See docs/CAR-STANDARD.md and the 20 Dec Four Realms reserve decisions.
// The two games have different versions of some cars and separate workshop holds.
export const racing = ['k','lhs','f512','gt40','lm250','p908','p906','p904','c9','mazda787b'];
export const classic = ['f400','fiat1100','lp400','t87','bz','carabo','stratoszero','miura','modulo','phantom','ghibli','f40','f400a','m1','cw311','c111','isdera','p330','chap2d','gto','dtype','birdcage','p550','m250f','autounion','toy','w100','xk120','etype','db5','gullwing','sl280','esprit','e24','p911s','p911'];
export const sports = ['nuvolari','p918','enzo','mclarenf1','w12','lpi800','t50','xkss','m6gt'];
export const utility = ['swing','cane','transporter','vwpickup','firetruck','sherp'];
export const road = [...racing,...classic,...sports,...utility];
export const dirt = ['trophy','beast','baja','rail','sherp','firetruck','cane','h1','lr','dump','manx','scg','greentruck','gulf','gas'];
// owner 2026-12-28: the cars that already race at Le Mans can be driven in Alameda too. Still held in both: osceola, fleetwood. conceptc, bmwe9 released 2026-12-29.
export const alamedaRacing = [...racing,'o','lh','f512m'];
export const alamedaClassic = [...classic,'bb','b507','cad66','bmwe9'];
export const alamedaSports = [...sports,'conceptc','bravo','genesis','ac'];
export const alamedaUtility = [...utility,'greentruck','fury','manx','lr','lm002','d130'];
export const alamedaRoad = [...new Set([...alamedaRacing,...alamedaClassic,...alamedaSports,...alamedaUtility])];
export const development = 'IN DEVELOPMENT';
