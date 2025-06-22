export let current = 0; // текущий активный индекс, экспортируем, чтобы можно было читать из основного кода

const menu = document.querySelector('.menu');
const menuBg = document.createElement('div');
menuBg.classList.add('menu-bg');
menu.prepend(menuBg); // добавляем подложку внутрь меню в начало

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
