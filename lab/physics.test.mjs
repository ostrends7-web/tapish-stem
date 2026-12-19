import {test} from 'node:test'
import assert from 'node:assert/strict'
import {g, experiment, heightAt, timeToGround} from './physics.mjs'

const close = (a,b) => assert.ok(Math.abs(a-b)<1e-10, a+' != '+b)

test('30 m from rest on Earth and the Moon',()=>{
  assert.deepEqual(g,[9.81,1.62])
  const t=experiment(1,30,5,0)
  assert.equal(t.delay,0)
  assert.deepEqual(t.land.map(x=>x.toFixed(2)),['2.47','6.09'])
  close(heightAt(t,0,1),25.095)
  close(heightAt(t,1,1),29.19)
  assert.ok(t.win)
  for (const guess of [1,2]) assert.equal(experiment(1,30,0,guess).win,false)
})

test('every allowed drop starts at rest, accelerates, then stays on the ground',()=>{
  for(let h=5;h<=60;h++){
    const t=experiment(1,h)
    assert.ok(t.land[0]<t.land[1])
    assert.equal(t.end,t.land[1])
    for(let i of [0,1]){
      close(heightAt(t,i,0),h)
      close(heightAt(t,i,t.air[i]/2),.75*h)
      close(heightAt(t,i,t.air[i]),0)
      close(heightAt(t,i,t.air[i]+1),0)
      close(timeToGround(h*4,g[i]),t.air[i]*2)
      let previous=h
      for(let n=0;n<=100;n++){
        const y=heightAt(t,i,t.air[i]*n/100)
        assert.ok(y>=0 && y<=previous)
        previous=y
      }
    }
  }
})

test('three-second target checks unrounded time and indicates which way to adjust',()=>{
  assert.ok(experiment(2,41).error<0)
  assert.ok(experiment(2,47).error>0)
  const winning=Array.from({length:56},(_,i)=>i+5).filter(h=>experiment(2,h).win)
  assert.deepEqual(winning,[42,43,44,45,46])
})

test('count waiting time once, only on Earth, without changing free-fall times',()=>{
  const base=experiment(1,20)
  const perfect=experiment(3,20,base.air[1]-base.air[0])
  close(perfect.gap,0)
  for(let i=0;i<=50;i++){
    const d=i/10
    const t=experiment(3,20,d)
    assert.deepEqual(t.air,base.air)
    close(t.land[1],base.land[1])
    close(t.land[0],d+base.land[0])
    close(t.end,Math.max(...t.land))
    close(heightAt(t,0,d),20)
    close(heightAt(t,0,d/2),20)
    close(heightAt(t,0,d+1),15.095)
    close(heightAt(t,1,1),19.19)
    close(heightAt(t,0,t.end),0)
    close(heightAt(t,1,t.end),0)
    assert.equal(t.win,d===2.9||d===3)
  }
})
