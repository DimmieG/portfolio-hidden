import { element } from "three/tsl";

export let current = 0;

const header = document.querySelector('.header');
const sections = document.querySelectorAll('.section');
const menu = document.querySelector('.menu');
const menuBg = document.createElement('div');
const homeScrollIcons = document.querySelector('.home-scroll-icons');
menuBg.classList.add('menu-bg');
menu.prepend(menuBg);

const menuBtns = Array.from(document.querySelectorAll('.menu-btn'));

function updateMenuBgPosition(activeIndex) {
  const menuWidth = menu.clientWidth;
  const cellWidth = menuWidth / menuBtns.length;

  menuBg.style.width = `${cellWidth}px`;
  menuBg.style.left = `${cellWidth * activeIndex}px`;
}

function setActiveButton(index) {
  menuBtns.forEach((btn, i) => {
    btn.classList.toggle('active-btn', i === index);
  });
  updateMenuBgPosition(index);
  current = index;
}

window.addEventListener('resize', () => {
  updateMenuBgPosition(current);
});

window.addEventListener('load', () => {
  setActiveButton(current);
});

export { setActiveButton, updateMenuBgPosition, menuBtns };

// SECTION PADDING

function updateContentMargin() {
  const computedStyle = getComputedStyle(header);

  const headerHeight = header.offsetHeight;
  const headerMarginTop = parseFloat(computedStyle.marginTop || '0');

  sections.forEach(elem => {
    elem.style.paddingTop = `${headerHeight + headerMarginTop}px`;
  });
}

updateContentMargin();

window.addEventListener('resize', updateContentMargin);
