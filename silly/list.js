// Every game on the menu. A new game needs its folder here, a card in index.html and a picture in pics.
const SILLY=["do-not-press-the-button", "parallel-parking-a-whale", "goose-lawyer", "traffic-jam-of-ducks", "is-it-soup", "escape-the-unlocked-room", "pigeon-job-interview", "snail-racing-manager", "is-this-a-chair", "pillow-inspector", "staring-contest-with-a-fish", "potato-manager", "reverse-fishing", "sock-detective", "bread-or-not-bread", "cat-employee-of-the-month", "loading-simulator", "haunted-toaster", "cloud-complaints-office", "rock-dating-show", "apology-simulator", "extreme-paint-drying", "sandwich-architect", "the-grand-button-sorting-games", "elevator-small-talk", "invisible-art-auction", "museum-of-one-spoon", "professional-waiter", "terms-and-conditions-the-game", "the-meeting"];
// A random game that is not the current one and, while it can be helped, not one of the last ten.
function another(now){
  let seen=[];try{seen=JSON.parse(sessionStorage.getItem('silly-seen'))||[]}catch(e){}
  if(now){seen=seen.filter(g=>g!==now).concat(now).slice(-10);try{sessionStorage.setItem('silly-seen',JSON.stringify(seen))}catch(e){}}
  const left=SILLY.filter(g=>!seen.includes(g));return left[Math.floor(Math.random()*left.length)];
}
// /silly/?l=en (from the English course and the club page) keeps the games in English from one to the next.
if(/[?&]l=en\b/.test(location.search))document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a&&!a.matches('.twin')&&a.origin===location.origin&&a.pathname.startsWith('/silly/'))a.search='?l=en'},true);
