const carousel = document.getElementById("book-spreads");
const viewer = document.getElementById("book-viewer");
const cover = document.querySelector(".book-cover");
const links = [...carousel.querySelectorAll(".spread-track a")];
const photos = [...document.querySelectorAll("#making-process a")];

const viewerTrack = viewer.querySelector(".spread-track");
let activeGallery;
viewer.append(carousel.querySelector(".page-controls").cloneNode(true));

function setupCarousel(container) {
  const track = container.querySelector(".spread-track");
  const controls = container.querySelector(".page-controls");
  const previous = controls.querySelector(".previous");
  const next = controls.querySelector(".next");
  const counter = controls.querySelector("output");
  let current = 0;

  function update(index) {
    const last = track.children.length - 1;
    current = index;
    // Keep arrow keys working when the button just used becomes disabled.
    if ((index === 0 && document.activeElement === previous) ||
        (index === last && document.activeElement === next)) {
      (container === carousel ? links[index] : track).focus({ preventScroll: true });
    }
    previous.disabled = index === 0;
    next.disabled = index === last;
    counter.value = (index + 1) + " / " + (last + 1);

    if (container === carousel) {
      for (const [i, link] of links.entries()) {
        link.tabIndex = i === index ? 0 : -1;
      }
    }
  }

  function show(index) {
    if (index < 0 || index >= track.children.length) return;
    track.scrollLeft = index * track.clientWidth;
    update(index);
  }

  track.addEventListener("scroll", () => {
    if (!track.clientWidth) return;
    const index = Math.round(track.scrollLeft / track.clientWidth);
    if (index !== current && index >= 0 && index < track.children.length) update(index);
  }, { passive: true });

  previous.addEventListener("click", () => show(current - 1));
  next.addEventListener("click", () => show(current + 1));
  // Direct links can leave the initial keyboard focus on the document.
  const keyTarget = container === viewer ? document : container;
  keyTarget.addEventListener("keydown", event => {
    if (container === viewer && !viewer.open) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    show(current + (event.key === "ArrowLeft" ? -1 : 1));
    if (container === carousel && track.contains(document.activeElement)) {
      links[current].focus({ preventScroll: true });
    }
  });

  controls.hidden = false;
  if (track.children.length) update(0);
  return { show, get index() { return current; } };
}

const inlineBook = setupCarousel(carousel);
const fullView = setupCarousel(viewer);

function openGallery(gallery, index) {
  if (activeGallery !== gallery) {
    activeGallery = gallery;
    const isBook = gallery === links;
    viewer.setAttribute("aria-labelledby", isBook ? "book-title" : "process-title");
    viewerTrack.setAttribute("aria-label", isBook ? "Book spreads" : "Studio photographs");
    viewer.querySelector("output").setAttribute("aria-label", isBook ? "Spread" : "Photo");
    viewerTrack.replaceChildren(...gallery.map(link => {
      const image = link.querySelector("img").cloneNode();
      if (!isBook) image.src = link.getAttribute("href");
      return image;
    }));
  }
  viewer.showModal();
  fullView.show(index);
}

function bindOpener(link, gallery, index) {
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    openGallery(gallery, index);
  });
}

for (const link of document.querySelectorAll('[aria-controls="book-viewer"]')) {
  bindOpener(link, links, 0);
}
for (const gallery of [links, photos]) {
  gallery.forEach((link, index) => bindOpener(link, gallery, index));
}

viewer.addEventListener("close", () => {
  if (activeGallery !== links) return;
  const restoreFocus = carousel.contains(document.activeElement);
  inlineBook.show(fullView.index);
  if (restoreFocus) links[inlineBook.index].focus({ preventScroll: true });
});

viewer.addEventListener("click", event => {
  if (event.target === viewer) viewer.close();
});

if (location.hash === "#open-book") {
  history.replaceState(null, "", "#lake-naroch");
  cover.focus({ preventScroll: true });
  openGallery(links, 0);
}
