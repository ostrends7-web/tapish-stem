// Constant near-surface g in m/s². Same initial height, zero initial velocity, no drag.
// Elapsed time is measured from pressing Release, including the optional launch delay.
export const g = [9.81,1.62]
export const timeToGround = (height, gravity) => Math.sqrt(2 * height / gravity)
export function experiment(stage, height, delay = 0, guess = null) {
  const air = g.map(gravity => timeToGround(height,gravity))
  const wait = stage === 3 ? delay : 0
  const land = [air[0]+wait,air[1]]
  const gap = land[0]-land[1]
  const error = stage === 2 ? land[0]-3 : gap
  const win = stage === 1 ? guess === 0 : Math.abs(error) <= (stage === 2 ? .08 : .12)
  return {stage,height,delay:wait,air,land,gap,guess,win,error,end:Math.max(...land)}
}
export function heightAt(trial,i,elapsed){
  if (elapsed>=trial.land[i])return 0
  const t=Math.max(0,elapsed-(i===0 ? trial.delay : 0))
  return Math.max(0,trial.height - .5*g[i]*t*t)
}
