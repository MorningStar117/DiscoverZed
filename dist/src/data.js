export const stays = [
  {id:'misuku', name:'Misuku Lodge', place:'Kabwe', province:'Central Province', price:600, type:'Lodge', guests:4, image:'pool', tags:['pool','budget','weekend'], description:'A relaxed lodge with a bright outdoor pool and easy access to Kabwe.'},
  {id:'golden', name:'Golden Sonnet', place:'Kabwe', province:'Central Province', price:1500, type:'Guesthouse', guests:2, image:'lodge', tags:['romantic','pool','budget'], description:'A cosy retreat for two with air conditioning, a pool and free Wi-Fi.'},
  {id:'luangwa', name:'Luangwa Valley Retreat', place:'South Luangwa (Mfuwe)', province:'Eastern Province', price:5300, type:'Lodge', guests:4, image:'luangwa', tags:['romantic','wildlife','safari','weekend'], description:'A boutique retreat with intimate bush dinners and night safaris near South Luangwa.'},
  {id:'zambezi', name:'Zambezi Sun Lodge', place:'Livingstone', province:'Southern Province', price:8600, type:'Lodge', guests:6, image:'sun', tags:['romantic','river','falls','weekend'], description:'A riverside escape known for sunset views and its proximity to Victoria Falls.'},
  {id:'kafue', name:'Kafue Wilderness Camp', place:'Kafue National Park', province:'Central Province', price:6100, type:'Camp', guests:4, image:'kafue', tags:['camping','wildlife','safari'], description:'An intimate thatched camp in the heart of the wilderness, with private decks and wildlife nearby.'},
  {id:'lower', name:'Lower Zambezi Tented Camp', place:'Kafue Flats', province:'Lusaka Province', price:9900, type:'Camp', guests:4, image:'river', tags:['camping','river','wildlife','safari'], description:'A peaceful riverfront camp tucked into the trees, with a fire deck and canoe safari experiences.'},
  {id:'river', name:'Riverbank Bush Camp', place:'Lower Zambezi', province:'Eastern Province', price:4200, type:'Camp', guests:6, image:'river', tags:['camping','river','wildlife'], description:'A simple bush camp for exploring the river and surrounding forests.'},
  {id:'garden', name:'Kabwe Garden Suites', place:'Kabwe', province:'Central Province', price:2200, type:'Guesthouse', guests:4, image:'pool', tags:['pool','weekend','budget'], description:'A comfortable garden stay with a pool, ideal for a quiet weekend away.'}
];
export const provinces = ['Central Province','Copperbelt Province','Eastern Province','Luapula Province','Lusaka Province','Muchinga Province','Northern Province','North Western Province','Southern Province','Western Province'];
export const featured = ['lower','zambezi','luangwa','kafue'].map(id=>stays.find(s=>s.id===id));
export function replaceStays(rows) {
  if (!Array.isArray(rows)) return false;
  stays.splice(0, stays.length, ...rows.map(row => ({
    id: row.id,
    name: row.name,
    place: row.place,
    province: row.province,
    price: Number(row.price),
    type: row.type,
    guests: Number(row.guests),
    image: row.image_url || row.image || '',
    image_url: row.image_url || '',
    tags: Array.isArray(row.tags) ? row.tags : [],
    description: row.description || '',
    featured: Boolean(row.featured),
    active: row.active !== false
  })).filter(stay => stay.active));
  featured.splice(0, featured.length, ...stays.filter(stay => stay.featured).slice(0, 4).map(stay => stay));
  if (!featured.length) featured.push(...stays.slice(0, 4));
  return true;
}
export const image = name => {
  if (!name) return '/images/lodge.jpg';
  if (/^https?:\/\//i.test(name) || name.startsWith('/')) return name;
  return '/images/'+name+'.jpg';
};
export const money = n => 'K'+n.toLocaleString('en-ZM');
export function recommend(text) {
  const q=text.toLowerCase();
  let results=stays;
  const terms=[['romantic','couple','honeymoon','two'],['camp','camping','tent'],['safari','wildlife','animals'],['budget','cheap','affordable'],['pool','swim'],['river','zambezi','water'],['falls','livingstone'],['kafue'],['luangwa'],['weekend','weekends']];
  const tags=['romantic','camping','safari','budget','pool','river','falls','kafue','luangwa','weekend'];
  const matches=terms.map((words,i)=>words.some(w=>q.includes(w))?tags[i]:null).filter(Boolean);
  const price=q.match(/(?:under|below|budget(?: of)?|up to|less than)\s*k?\s*([\d,]+)/);
  if(price) results=results.filter(s=>s.price<=Number(price[1].replaceAll(',','')));
  if(matches.length) {
    const score=s=>matches.reduce((n,t)=>n+(s.tags.includes(t)||s.name.toLowerCase().includes(t)||s.place.toLowerCase().includes(t)?1:0),0);
    results=results.filter(s=>score(s)>0).sort((a,b)=>score(b)-score(a));
  }
  return results.slice(0,4);
}
