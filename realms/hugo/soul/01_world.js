// The dorm's world (soul-core 02_grounded.js reads it): no dove is drawn in the dorm; the visitor is the person behind the camera,
// present while the page is visible to them. The dorm repertoire has no object-bound act today, so the gate has nothing to refuse yet.
window.__beingId='hugo';
window.__worldHas=Object.assign(window.__worldHas||{},{dove:false,visitor:document.visibilityState==='visible'});
document.addEventListener('visibilitychange',()=>{window.__worldHas.visitor=document.visibilityState==='visible';});
