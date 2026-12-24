import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from 'three';
import {worldFrames, chartWeight, geodeticPosition, interpolateRoute, createPlanet, parkingLayout, sunDirection, theatreView, zoomRange} from '../src/world.js';

test('the native planet is one camera-independent mesh within the Unreal exchange limits', () => {
  const planet = createPlanet();
  assert.equal(planet.children.length,1);
  const {geometry,material}=planet.children[0];
  assert.equal(geometry.parameters.radius,100);
  assert.ok(geometry.index.count<=3000000);
  assert.ok(12+24*geometry.attributes.position.count+4*geometry.index.count<24*1024*1024);
  assert.equal(material.isShaderMaterial,undefined);
});

const near = (actual, expected, epsilon = 1e-7) => assert.ok(Math.abs(actual - expected) < epsilon, `${actual} should be near ${expected}`);

test('Earth coordinates align equirectangular longitude with Three sphere UVs', () => {
  const greenwich = geodeticPosition(0, 0), east = geodeticPosition(0, 90), north = geodeticPosition(90, 0);
  near(greenwich.x, 100); near(greenwich.y, 0); near(greenwich.z, 0);
  near(east.x, 0); near(east.z, -100); near(north.y, 100);
  near(geodeticPosition(45, -120, 637.10088).length(), 110);
});

test('interpolation traverses the short antimeridian arc without crossing the Earth', () => {
  const route = [{t: 0, lat: 15, lon: 179, alt: 490}, {t: 60, lat: 15, lon: -179, alt: 510}];
  const middle = interpolateRoute(route, 30);
  near(Math.abs(middle.lon), 180); near(middle.alt, 500);
  assert.ok(middle.lat > 15 && middle.lat < 15.01, 'a great-circle path bends poleward');
  near(geodeticPosition(middle.lat, middle.lon, middle.alt).length(), 100 + 500 * 100 / 6371.0088);
});

test('polar tracks use a great circle, not a straight latitude/longitude interpolation', () => {
  const middle = interpolateRoute([{t: 0, lat: 80, lon: -90, alt: 500}, {t: 100, lat: 80, lon: 90, alt: 500}], 50);
  near(middle.lat, 90, 0.00001);
  assert.ok(Number.isFinite(middle.lon));
});

test('seeking clamps to route endpoints and interpolation is unchanged after rewind', () => {
  const route = [{t: 0, lat: 10, lon: 100, alt: 0}, {t: 100, lat: 20, lon: 120, alt: 12}, {t: 200, lat: 30, lon: 130, alt: 10}];
  assert.equal(interpolateRoute(route, -20), route[0]);
  assert.equal(interpolateRoute(route, 500), route[2]);
  assert.equal(interpolateRoute(route, 100).lat, 20);
  const checkpoint = interpolateRoute(route, 43);
  interpolateRoute(route, 190); interpolateRoute(route, 10);
  assert.deepEqual(interpolateRoute(route, 43), checkpoint);
  assert.deepEqual(route[1], {t: 100, lat: 20, lon: 120, alt: 12});
});

test('sun direction follows exercise UTC and reverses without accumulating rotations', () => {
  const epoch = Date.UTC(2026, 2, 20, 12);
  const noon = sunDirection(epoch, 0), evening = sunDirection(epoch, 6 * 3600);
  near(noon.length(), 1); near(evening.length(), 1);
  assert.ok(noon.x > 0.99, 'equinox UTC noon illuminates near Greenwich');
  assert.ok(evening.z > 0.99, 'six hours later the subsolar point moves west');
  assert.ok(Math.abs(noon.dot(evening)) < 0.01);
  const checkpoint = sunDirection(epoch, 12345).toArray();
  sunDirection(epoch, 75000);
  assert.deepEqual(sunDirection(epoch, 12345).toArray(), checkpoint);
});

test('solar seasonality changes the terminator rather than assuming an equatorial Sun', () => {
  const june = sunDirection(Date.UTC(2026, 5, 21, 12), 0), december = sunDirection(Date.UTC(2026, 11, 21, 12), 0);
  assert.ok(june.y > 0.39 && june.y < 0.41);
  assert.ok(december.y < -0.39 && december.y > -0.41);
});


test('UTC sunset and sunrise cross a Pacific longitude smoothly through midnight and on rewind', () => {
  const epoch=Date.UTC(2026,2,20);
  const point=geodeticPosition(0,120).normalize();
  const light=h=>point.dot(sunDirection(epoch,h*3600));
  assert.ok(light(4)>.98 && light(16)<-.98);
  assert.ok(light(9)>0 && light(11)<0);
  assert.ok(light(21)<0 && light(23)>0);
  assert.ok(Math.abs(light(24-.0001)-light(24))<.0001);
  assert.ok(light(10)>light(10+.5/3600));
  assert.equal(light(24),point.dot(sunDirection(epoch+86400000,0)));
});

test('chart is confined to close zoom or an unavailable mosaic', () => {
  assert.equal(chartWeight(9),1);
  assert.ok(chartWeight(14)>chartWeight(21));
  assert.ok(chartWeight(21)>0 && chartWeight(14)<1);
  for(const range of [25,65,95,382]){
    assert.equal(chartWeight(range),0);
    assert.equal(chartWeight(range,false),1);
  }
});

test('portrait zoom stays continuous from the whole globe and after rotation', () => {
  const aspect=390/844, surface=382/aspect-100;
  near(zoomRange(surface,1.25,aspect),surface);
  near(zoomRange(surface,.98,aspect),surface*.98);
  near(zoomRange(surface*.98,1/.98,aspect),surface);
  near(zoomRange(surface,1.25,1/aspect),surface);
  near(zoomRange(surface,.98,1/aspect),surface*.98);
  near(zoomRange(500,1.25,1.6),520);
  near(zoomRange(8,.8,aspect),7);
});

test('theatre holds both ends of the region in portrait and landscape', () => {
  for(const aspect of [.44,1,1.6,2.1]){
    const camera=new PerspectiveCamera(43,aspect,.1,1800);
    const {lat,lon,range,tilt}=theatreView(aspect);
    const centre=geodeticPosition(lat,lon);
    const normal=centre.clone().normalize();
    const north=new Vector3().crossVectors(normal,geodeticPosition(0,lon+90)).normalize();
    camera.position.copy(centre).addScaledVector(normal,range*Math.cos(tilt))
      .addScaledVector(north,-range*Math.sin(tilt));
    camera.up.copy(north);
    camera.lookAt(centre);
    camera.updateMatrixWorld();
    for(const [y,x] of [[10,107],[16,120],[14,145]]){
      const projected=geodeticPosition(y,x).project(camera);
      assert.ok(Math.abs(projected.x)<.91 && Math.abs(projected.y)<.4);
    }
  }
});

test('five parked slots and three airfield tags avoid overlap even on a small globe', () => {
  const groups=[[191,427,13,2],[189,439,25,1],[244,424,12,2]].map(([x,y,length,count])=>({
    x,y,tag:{textContent:'A'.repeat(length)},stand:Array.from({length:count},()=>({}))
  }));
  const {occupied,tags,slots}=parkingLayout(groups,360,840,18,true);
  assert.equal(tags.size,3);
  assert.equal(slots.size,5);
  for(const [i,a] of occupied.entries()){
    assert.ok(a.left>=0 && a.right<=360);
    for(const b of occupied.slice(i+1))
      assert.ok(a.left>=b.right || b.left>=a.right || Math.abs(a.cy-b.cy)>=25);
  }
  assert.equal(parkingLayout(groups,360,840,18,false).tags.size,0);
});

test('scrubbing a minute at the dateline and near either pole keeps equal arc steps', () => {
  for(const [lat,start,end] of [[15,178,-178], [78,-174,173], [89,-78,96], [-89,96,-78]]){
    const route=[{t:0,lat,lon:start,alt:500},{t:60,lat,lon:end,alt:501}];
    const at = t => {
      const p=interpolateRoute(route,t);
      return geodeticPosition(p.lat,p.lon,p.alt);
    };
    const arc=at(0).angleTo(at(60));
    assert.ok(arc>0 && arc<.08);
    const frames=Array.from({length:61},(_,i)=>at(i));
    for(let i=60;i>0;i--){
      const frame=at(i);
      near(frame.angleTo(frames[i-1]),arc/60,1e-11);
      near(frame.length(),100+(500+i/60)*100/6371.0088);
      assert.ok(frame.equals(frames[i]));
    }
  }
});

test('a track crossing the pole keeps sub-second motion on both sides of the sample', () => {
  for(const sign of [-1,1]){
    const route=[{t:0,lat:88*sign,lon:0},{t:60,lat:88*sign,lon:180}];
    const delta=.000003;
    const a=interpolateRoute(route,30-delta), b=interpolateRoute(route,30+delta);
    near(a.lat,sign*(90-delta/15),1e-10);
    near(b.lat,a.lat,1e-10);
    const from=geodeticPosition(a.lat,a.lon), to=geodeticPosition(b.lat,b.lon);
    near(from.distanceTo(to),200*Math.sin(delta*Math.PI/2700),1e-11);
  }
});

test('a paused map skips repeated draws but responds to camera movement and changes to the scene',()=>{
  const frames=worldFrames(), pose=theatreView(1.4), options={contacts:new Map()};
  const draw=(t=0,selected=null)=>frames.changed(t,pose,selected,options);
  assert.equal(draw(),true);
  for(let i=0;i<120;i++)assert.equal(draw(),false);
  pose.range-=.1;
  assert.equal(draw(),true);
  pose.heading+=.02;
  assert.equal(draw(),true);
  pose.heading+=1e-10;
  assert.equal(draw(),false);
  options.weather=false;
  assert.equal(draw(),true);
  options.stops=[];
  assert.equal(draw(),true);
  options.stopPanel={offsetTop:660};
  assert.equal(draw(),true);
  options.stopPanel.offsetTop=490;
  assert.equal(draw(),true);
  assert.equal(draw(0,'selected'),true);
  assert.equal(draw(0,'selected'),false);
  assert.equal(draw(1,'selected'),true);
  assert.equal(draw(1,'selected'),false);
  // Repaint once after a texture arrives or the drawing buffer is reset.
  frames.invalidate();
  assert.equal(draw(1,'selected'),true);
  assert.equal(draw(1,'selected'),false);
  assert.equal(draw(0,'selected'),true);
});
