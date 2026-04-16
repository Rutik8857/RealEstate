document.addEventListener('DOMContentLoaded', () => {
    // We target the parent list element to enable event delegation for dynamic cards
    const propertyList = document.querySelector('.property-list');
    const modal = document.querySelector('.property-view-modal');
    const closeButton = document.querySelector('.close-button');
    const modalImg = document.querySelector('.modal-img');
    const modalTitle = document.querySelector('.modal-title');
    const modalPrice = document.querySelector('.modal-price');
    const modalDescription = document.querySelector('.modal-description');
    const modalDetails = document.querySelector('.modal-details');

    // Event Delegation: listen to clicks on the property container
    propertyList.addEventListener('click', (event) => {
        const card = event.target.closest('.property-card');
        
        // Ignore if click was outside a card, or specifically on the "add to favorites" button
        if (card && !event.target.closest('.card-action-btn')) {
            // Extract dynamic data from the clicked card
            const title = card.querySelector('.card-title').textContent;
            const price = card.querySelector('.meta-text').textContent;
            const imgSrc = card.querySelector('.img-cover').src;
            const description = card.querySelector('.img-cover').alt;
            const details = card.querySelector('.card-list').innerHTML;

            // Set Modal Elements
            modalTitle.textContent = title;
            modalPrice.textContent = price;
            modalImg.src = imgSrc;
            modalDescription.textContent = description;
            modalDetails.innerHTML = details;

            modal.style.display = 'block';
        }
    });

    closeButton.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    window.addEventListener('click', (event) => {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    });
});
