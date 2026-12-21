// Explicit release lists, independent of which builders happen to be imported.
// See docs/CAR-STANDARD.md and the 20 Dec Four Realms reserve decisions.
// The two games have different versions of some cars and separate workshop holds.
export const racing = ['k','lhs','f512','gt40','lm250','p906','p904','c9'];
export const classic = ['t87','bz','carabo','phantom','ghibli','m1','cw311','toy'];
export const sports = ['t50','xkss','m6gt'];
export const utility = ['swing','cane','firetruck','sherp','fury'];
export const road = [...racing,...classic,...sports,...utility];
export const dirt = ['sherp','firetruck','cane','fury','h1','lr','dump','manx','greentruck','gulf','gas'];
export const development = 'IN DEVELOPMENT';
