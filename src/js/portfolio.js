const projects = [
  {
    name: "APPILO",
    stack: [
      "./icons/tools-logo/react.svg",
      "./icons/tools-logo/sass.svg",
      "./icons/tools-logo/javascript.svg",
      "./icons/tools-logo/vite.svg",
    ],
    background: "url(./images/projects/appilo-screenshot.png)",
    link: "https://dimmieg.github.io/appilo/"
  },
  {
    name: "THE BOX",
    stack: [
      "./icons/tools-logo/html.svg",
      "./icons/tools-logo/sass.svg",
      "./icons/tools-logo/javascript.svg"
    ],
    background: "url(./images/projects/thebox-screenshot.png)",
    link: "https://dimmieg.github.io/thebox/"
  },
  {
    name: "KRONIX",
    stack: [
      "./icons/tools-logo/html.svg",
      "./icons/tools-logo/sass.svg",
      "./icons/tools-logo/typescript.svg",
      "./icons/tools-logo/vite.svg",
    ],
    background: "url(./images/projects/kronix-screenshot.png)",
    link: "https://dimmieg.github.io/kronix/"
  },
  {
    name: "PORTFOLIO",
    stack: [
      "./icons/tools-logo/html.svg",
      "./icons/tools-logo/sass.svg",
      "./icons/tools-logo/javascript.svg",
      "./icons/tools-logo/threejs.svg",
      "./icons/tools-logo/vite.svg",
    ],
    background: "url(./images/projects/dg-screenshot.png)",
    link: "https://dimmieg.github.io/appilo/"
  },
  {
    name: "TBD",
    stack: [
      "./icons/tools-logo/react.svg",
      "./icons/tools-logo/javascript.svg",
      "./icons/tools-logo/sass.svg",
      "./icons/tools-logo/vite.svg",
    ],
    background: "url(./images/projects/appilo-screenshot.png)",
    link: "https://dimmieg.github.io/appilo/"
  }
];

const dots = document.querySelectorAll('.project-dot-outter');
const projectName = document.createElement('span');
const projectsField = document.querySelector('.projects-field');
const projectInfo = document.getElementById('project-info');
// const projectInfoName = document.getElementById('project-info-name');
const projectInfoStack = document.getElementById('project-info-stack');

// POP-UP PROJECTS

dots.forEach((dot, index) => {

  const projectName = document.createElement('span'); // ← переместить сюда
  projectName.textContent = `${projects[index].name}`;
  projectName.style.position = 'absolute';
  projectName.style.top = '-2rem';
  projectName.style.pointerEvents = 'none';
  projectName.style.whiteSpace = 'nowrap';
  dot.append(projectName);

  dot.addEventListener('mouseenter', () => {

    projectInfo.classList.remove("instant-hide");
    
    projectInfo.style.backgroundImage = projects[index].background;
    projectInfo.classList.add("visible");
    projectInfo.classList.add("project-info-animate");

    // projectInfoName.textContent = projects[index].name;

    projects[index].stack.forEach(icon => {
      const img = document.createElement("img");
      img.src = icon;
      img.alt = `${icon} logo`;
      projectInfoStack.appendChild(img);
    });
  });

  dot.addEventListener('mouseleave', () => {

    projectInfo.classList.add("instant-hide");

    projectInfo.style.backgroundImage = "";
    projectInfo.classList.remove("visible");
    projectInfo.classList.remove("project-info-animate");

    // projectInfoName.textContent = "";

    projectInfoStack.innerHTML = "";
  });

  dot.addEventListener('click', () => {
  window.open(projects[index].link, '_blank', 'noopener,noreferrer');
});
});

// PROJECT INFO POSITIONING

document.querySelectorAll('.project-dot-outter').forEach((dot, index) => {
  dot.addEventListener('mouseenter', () => {
    const dotRect = dot.getBoundingClientRect();
    const parentRect = projectsField.getBoundingClientRect();
    const infoRect = projectInfo.getBoundingClientRect();

    const space = {
      top: dotRect.top - parentRect.top,
      bottom: parentRect.bottom - dotRect.bottom,
      left: dotRect.left - parentRect.left,
      right: parentRect.right - dotRect.right,
    };

    let top = 0;
    let left = 0;
    let offset; // начальный offset

    // Определяем направление, где достаточно места
    if (space.bottom >= infoRect.height) {
      // Вниз
      offset = 10;
      top = dot.offsetTop + dot.offsetHeight + offset;
      left = dot.offsetLeft + dot.offsetWidth / 2 - infoRect.width / 2;
    } else if (space.top >= infoRect.height) {
      // Вверх
      offset = -20;
      top = dot.offsetTop - infoRect.height + offset; // offset отрицательный
      left = dot.offsetLeft + dot.offsetWidth / 2 - infoRect.width / 2;
    } else if (space.right >= infoRect.width) {
      // Справа
      offset = 10;
      top = dot.offsetTop + dot.offsetHeight / 2 - infoRect.height / 2;
      left = dot.offsetLeft + dot.offsetWidth + offset;
    } else if (space.left >= infoRect.width) {
      // Слева
      offset = 10;
      top = dot.offsetTop + dot.offsetHeight / 2 - infoRect.height / 2;
      left = dot.offsetLeft - infoRect.width - offset;
    } else {
      // По центру (если не влезает никуда)
      offset = 10;
      top = dot.offsetTop + dot.offsetHeight + offset;
      left = dot.offsetLeft;
    }

    // Ограничим положение в пределах родителя
    const maxLeft = projectsField.clientWidth - infoRect.width;
    const maxTop = projectsField.clientHeight - infoRect.height;

    projectInfo.style.left = Math.max(0, Math.min(left, maxLeft)) + 'px';
    projectInfo.style.top = Math.max(0, Math.min(top, maxTop)) + 'px';

    projectInfo.style.opacity = '1';
    projectInfo.style.transform = 'scale(1)';
    projectInfo.style.pointerEvents = 'auto';
  });

  dot.addEventListener('mouseleave', () => {
    projectInfo.style.opacity = '0';
    projectInfo.style.transform = 'scale(0.95)';
    projectInfo.style.pointerEvents = 'none';
  });
});

// TRACKING LINES

function drawConnections() {
  const svg = document.getElementById('connection-lines');

  if (!svg || dots.length < 2) return;

  const connections = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 3],
    [1, 4],
    [2, 3],
    [2, 4],
    [3, 4]
  ];

  // Очистим предыдущие линии
  svg.innerHTML = '';

  // Установим размеры SVG по контейнеру
  const container = svg.parentElement;
  const containerRect = container.getBoundingClientRect();

  svg.setAttribute('width', containerRect.width);
  svg.setAttribute('height', containerRect.height);

  const positions = [];

  dots.forEach(dot => {
    const x = dot.offsetLeft + dot.offsetWidth / 2;
    const y = dot.offsetTop + dot.offsetHeight / 2;
    positions.push({ x, y });
  });

  // Рисуем линии только между точками, указанных в connections
  connections.forEach(([i, j]) => {
    // Проверяем, что индексы валидные
    if (positions[i] && positions[j]) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', positions[i].x);
      line.setAttribute('y1', positions[i].y);
      line.setAttribute('x2', positions[j].x);
      line.setAttribute('y2', positions[j].y);
      line.setAttribute('stroke', '#fff3');
      line.setAttribute('stroke-width', '2');
      svg.appendChild(line);
    }
  });
}

window.addEventListener('load', () => {
  drawConnections();
  window.addEventListener('resize', drawConnections);
});