import templates from './templates.js';

class Gallery {
  constructor() {
    this.photos = null;
    this.activePhotoId = null;
    this.comments = null;

    this.figures = null;
    this.firstFigure = null
    this.lastFigure = null
    this.currentFigure = null;

    this.slides = document.getElementById('slides');
    this.infoHeader = document.getElementById('information');
    this.commentsList = document.querySelector('#comments ul');
    this.previous = document.querySelector('.prev');
    this.next = document.querySelector('.next');
    this.commentForm = document.querySelector('form');

    this.bindEvents();
  }

  bindEvents() {
    this.previous.addEventListener('click', this.handlePreviousClick.bind(this));
    this.next.addEventListener('click', this.handleNextClick.bind(this));
    this.infoHeader.addEventListener('click', this.handleInfoHeaderClick.bind(this));
    this.commentForm.addEventListener('submit', this.handleCommentSubmit.bind(this));
  }

  async fetchPhotos() {
    let response = await fetch('/photos');
    return response.json();
  }

  renderPhotos(photos) {
    this.slides.innerHTML = templates.photos(photos);
  }

  renderPhotoInformation(id) {
    let photo = this.#findPhoto(id);
    this.infoHeader.innerHTML = templates.photoInformation(photo);
  }

  async renderAllPhotoContent(){
    this.renderPhotoInformation(this.activePhotoId);
    this.comments = await this.fetchCommentsFor(this.activePhotoId);
    this.renderComments();
  }

  async fetchCommentsFor(photoId) {
    let response = await fetch(`/comments?photo_id=${photoId}`);
    return response.json();
  }

  renderComments() {
    this.commentsList.innerHTML = templates.comments(this.comments);
  }

  renderNewComment(comment) {
    let newListItem = document.createElement('li');
    newListItem.innerHTML = templates.comment(comment);
    this.commentsList.append(newListItem);

    this.commentsList = document.querySelector('#comments ul');
  }

  changeFigure(newFigure) {
    this.currentFigure.classList.remove('show');
    newFigure.classList.add('show');
    this.activePhotoId = Number(newFigure.dataset.id);
    this.currentFigure = newFigure;

    this.renderAllPhotoContent()
  }

  handlePreviousClick(event) {
    event.preventDefault();

    let newFigure = this.currentFigure.previousElementSibling || this.lastFigure;
    this.changeFigure(newFigure);
  }

  handleNextClick(event) {
    event.preventDefault();

    let newFigure = this.currentFigure.nextElementSibling || this.firstFigure;
    this.changeFigure(newFigure);
  }

  async postButtonClick(id, href) {
    let response = await fetch(href, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ photo_id: id }),
    });
    return response.json();
  }

  async handleInfoHeaderClick(event) {
    event.preventDefault();
    let button = event.target;
    let buttonType = button.getAttribute('data-property');
    if (!buttonType) return;

    let href = button.getAttribute('href');
    let dataId = Number(button.getAttribute('data-id'));
    let text = button.textContent;

    let json = await this.postButtonClick(dataId, href);
    let newTotal = json.total;

    button.textContent = text.replace(/\d+/, newTotal);

    this.#findPhoto(this.activePhotoId)[buttonType] = newTotal;
  }

  async postComment(href, method, params) {
    let response = await fetch(href, {
      method,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
      },
      body: params,
    });

    return response.json();
  }

  async handleCommentSubmit(event) {
    event.preventDefault();

    let href = this.commentForm.getAttribute('action');
    let method = this.commentForm.getAttribute('method');
    let data = new FormData(this.commentForm);
    data.set('photo_id', this.activePhotoId);
    let params = new URLSearchParams(data);

    let json = await this.postComment(href, method, params);
    this.renderNewComment(json);
    this.commentForm.reset();
  }

  async main() {
    this.photos = await this.fetchPhotos();
    this.renderPhotos(this.photos);
    this.activePhotoId = this.photos[0].id;

    let slideshow = document.getElementById('slideshow');
    this.figures = slideshow.querySelectorAll('figure');
    this.firstFigure = this.figures[0];
    this.lastFigure = this.figures[this.figures.length - 1];
    this.currentFigure = this.firstFigure;

    this.currentFigure.classList.add('show');

    this.renderAllPhotoContent();
  }

  #findPhoto(id) {
    return this.photos.find(photo => photo.id === id);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  let gallery = new Gallery();
  gallery.main();
});
