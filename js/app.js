const btn = document.querySelector('#detail');
let n=0;

btn.addEventListener('click', () => {
  n++;
  alert(`Button clicked ${n} times!`);
});
