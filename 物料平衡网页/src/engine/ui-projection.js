// UI compatibility adapter. Only the canonical inputs/authoritative edits enter
// the isolated solver. Materialized legacy fields remain readable for existing
// reports and JSON exports, and are never used as an alternative matrix input.
const {active,enabled,stoich,massRuleText,rate,restPct,wt}=window.EIACompute;
function applyCalculationProjection(p,calc){
 p.correctMass=calc.projection.correctMass;
 for(let i=0;i<p.units.length;i++){
  const u=p.units[i],v=calc.projection.units[i];if(!u.mx)continue;
  for(const k of ['feeds','reactions','emis'])u[k]=v[k];
  // Keep the existing authoritative outlet alias and exact property ordering.
  u.mx.faults=v.mx.faults;u.outlets=u.mx.three;u.split=v.split;
  if(u.mx.step&&v.mx.step)for(const q of u.mx.step.doses||[]){const d=v.mx.step.doses.find(d=>d.id===q.id);if(d){q.qty=d.qty;q.k=d.k}}
  for(let j=0;j<u.mx.cols.length;j++){
   const c=u.mx.cols[j],d=v.mx.cols[j];
   if(Object.hasOwn(d,'excess'))c.excess=d.excess;
   if(Object.hasOwn(d,'actual'))c.actual=d.actual;
  }
 }
 calc.result.units=p.units;
 return calc.result;
}
function calculate(p){return window.EIACompute.solveProject(p,Object.fromEntries(Object.entries(U.R?.S||{}).map(([id,s])=>[id,s.name])));}
function solve(p){
 window.EIACompute.migrateOutlets161(p);
 const calc=calculate(p);const result=applyCalculationProjection(p,calc);
 stats.clear();for(const [id,v]of calc.stats)stats.set(id,v);
 return result;
}

