let artworkList = document.getElementById('artworkList');
let loadMoreButton = document.getElementById('loadMore');

if (artworkList && loadMoreButton) {
    let artworkIcon = artworkList.getElementsByClassName('artworkIcon');
    let artworkPerLoad = 20;
    let visibleArtworks = artworkPerLoad;

    // hide everything after 20 artworks
    for (let i = 0; i < artworkIcon.length; i++) {
        if (i >= visibleArtworks) {
            artworkIcon[i].style.display = 'none';
        }
    }


    // hide button if less than 20
    if (artworkIcon.length <= artworkPerLoad) {
        loadMoreButton.style.display = 'none';
    }

    loadMoreButton.addEventListener('click', () => {
        visibleArtworks += artworkPerLoad;

        // load more
        for (let i = 0; i < artworkIcon.length; i++) {
            if (i < visibleArtworks) {
                artworkIcon[i].style.display = 'block';
            }
        }

        // hide button when all artwork visible
        if (visibleArtworks >= artworkIcon.length) {
            loadMoreButton.style.display = 'none';
        }
    });
}