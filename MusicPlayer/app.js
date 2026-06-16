// AuraPlayer - Premium Music Player JavaScript Logic

// 1. Tracks Data Source
const trackList = [
    {
        id: 1,
        title: "Retro Wave",
        artist: "SoundHelix Synth",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
        cover: "assets/retro_wave.png",
        duration: "6:12"
    },
    {
        id: 2,
        title: "Cyberpunk City",
        artist: "SoundHelix Neon",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
        cover: "assets/cyberpunk_city.png",
        duration: "7:05"
    },
    {
        id: 3,
        title: "Acoustic Sunset",
        artist: "SoundHelix Folk",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
        cover: "assets/acoustic_sunset.png",
        duration: "5:44"
    },
    {
        id: 4,
        title: "Midnight Jazz",
        artist: "SoundHelix Blues",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
        cover: "assets/midnight_jazz.png",
        duration: "5:02"
    },
    {
        id: 5,
        title: "Neon Dreams",
        artist: "SoundHelix Synth",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
        cover: "assets/retro_wave.png",
        duration: "6:02"
    },
    {
        id: 6,
        title: "Summer Vibe",
        artist: "SoundHelix Folk",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
        cover: "assets/acoustic_sunset.png",
        duration: "5:53"
    },
    {
        id: 7,
        title: "Cyberpunk Alley",
        artist: "SoundHelix Neon",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
        cover: "assets/cyberpunk_city.png",
        duration: "7:18"
    },
    {
        id: 8,
        title: "Acoustic Forest",
        artist: "SoundHelix Folk",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
        cover: "assets/acoustic_sunset.png",
        duration: "5:38"
    },
    {
        id: 9,
        title: "Smooth Evening",
        artist: "SoundHelix Blues",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
        cover: "assets/midnight_jazz.png",
        duration: "7:02"
    },
    {
        id: 10,
        title: "Pixel Adventure",
        artist: "SoundHelix Synth",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
        cover: "assets/retro_wave.png",
        duration: "8:42"
    }
];

// 2. Playback State
let currentTrackIndex = 0;
let isPlaying = false;
let isShuffle = false;
// Repeat states: 'none' (stops at end), 'all' (loops playlist), 'one' (loops single track)
let repeatState = 'all'; 
let prevVolume = 0.7;
let activePlaylist = [...trackList]; // Active list after filtering
let shuffleQueue = []; // Shuffled tracks tracker to prevent playing duplicates in a session

// 3. DOM Elements
const audio = document.getElementById('audio-player');
const playBtn = document.getElementById('play-btn');
const playIcon = document.getElementById('play-icon');
const pauseIcon = document.getElementById('pause-icon');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const shuffleBtn = document.getElementById('shuffle-btn');
const repeatBtn = document.getElementById('repeat-btn');

const trackArt = document.getElementById('track-art');
const albumArtContainer = document.getElementById('album-art');
const trackTitle = document.getElementById('track-title');
const trackArtist = document.getElementById('track-artist');
const equalizer = document.getElementById('equalizer');

const progressSlider = document.getElementById('progress-slider');
const progressFill = document.getElementById('progress-fill');
const currentTimeEl = document.getElementById('current-time');
const totalDurationEl = document.getElementById('total-duration');

const volumeBtn = document.getElementById('volume-btn');
const volumeHighIcon = document.getElementById('volume-high-icon');
const volumeMuteIcon = document.getElementById('volume-mute-icon');
const volumeSlider = document.getElementById('volume-slider');
const volumeFill = document.getElementById('volume-fill');

const playlistPanel = document.getElementById('playlist-panel');
const playlistToggleBtn = document.getElementById('playlist-toggle-btn');
const playlistList = document.getElementById('playlist-list');
const trackCountEl = document.getElementById('track-count');

const searchToggleBtn = document.getElementById('search-toggle-btn');
const searchContainer = document.getElementById('search-container');
const searchInput = document.getElementById('search-input');
const searchClearBtn = document.getElementById('search-clear-btn');

// 4. Initial Setup & Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    loadSettings();
    renderPlaylist();
    loadTrack(currentTrackIndex, false); // Load track without autoplaying initially
    setupEventListeners();
    updateVolumeSliderUI(audio.volume);
    updateRepeatButtonUI();
});

// Setup All Interactive Listeners
function setupEventListeners() {
    // Playback control
    playBtn.addEventListener('click', togglePlay);
    prevBtn.addEventListener('click', prevTrack);
    nextBtn.addEventListener('click', nextTrack);
    shuffleBtn.addEventListener('click', toggleShuffle);
    repeatBtn.addEventListener('click', toggleRepeat);

    // Audio Engine Events
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('durationchange', updateDuration);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleTrackEnd);

    // Progress slider controls
    progressSlider.addEventListener('input', handleProgressInput);
    progressSlider.addEventListener('change', handleProgressChange);

    // Volume slider controls
    volumeBtn.addEventListener('click', toggleMute);
    volumeSlider.addEventListener('input', handleVolumeInput);

    // Sidebar playlist toggle
    playlistToggleBtn.addEventListener('click', togglePlaylistPanel);

    // Search functionality
    searchToggleBtn.addEventListener('click', toggleSearchPanel);
    searchInput.addEventListener('input', handleSearch);
    searchClearBtn.addEventListener('click', clearSearch);

    // Keyboard controls for convenience
    document.addEventListener('keydown', handleKeyboardControls);
}

// 5. Load and Save Settings (Local Storage)
function loadSettings() {
    const savedIndex = localStorage.getItem('aura_trackIndex');
    const savedVolume = localStorage.getItem('aura_volume');
    const savedShuffle = localStorage.getItem('aura_shuffle');
    const savedRepeat = localStorage.getItem('aura_repeat');

    if (savedIndex !== null) currentTrackIndex = parseInt(savedIndex, 10);
    if (savedVolume !== null) {
        audio.volume = parseFloat(savedVolume);
        prevVolume = audio.volume;
    } else {
        audio.volume = 0.7;
    }
    if (savedShuffle !== null) {
        isShuffle = savedShuffle === 'true';
        if (isShuffle) shuffleBtn.classList.add('active');
    }
    if (savedRepeat !== null) {
        repeatState = savedRepeat;
    }
}

function saveSettings() {
    localStorage.setItem('aura_trackIndex', currentTrackIndex);
    localStorage.setItem('aura_volume', audio.volume);
    localStorage.setItem('aura_shuffle', isShuffle);
    localStorage.setItem('aura_repeat', repeatState);
}

// 6. Track Loading Logic
function loadTrack(index, autoPlay = true) {
    if (activePlaylist.length === 0) return;

    // Boundary check
    if (index < 0) index = activePlaylist.length - 1;
    if (index >= activePlaylist.length) index = 0;

    currentTrackIndex = index;
    const track = activePlaylist[currentTrackIndex];

    // Find the original track index to highlight in the DOM
    const originalIndex = trackList.findIndex(t => t.id === track.id);

    // Update player interface metadata
    trackTitle.textContent = track.title;
    trackArtist.textContent = track.artist;
    trackArt.src = track.cover;
    trackArt.alt = `${track.title} Cover`;
    totalDurationEl.textContent = track.duration;

    // Reset layout progress bars
    progressSlider.value = 0;
    progressFill.style.width = '0%';
    currentTimeEl.textContent = "0:00";

    // Set source in native element
    audio.src = track.src;
    audio.load();

    // Check title length to trigger marquee scrolling effect if overflows
    checkTitleOverflow();

    // Update active row in play queue playlist
    updateActivePlaylistRow(originalIndex);

    // Sync Playback state
    if (autoPlay) {
        playAudio();
    } else {
        pauseAudio();
    }

    saveSettings();
}

function checkTitleOverflow() {
    const container = trackTitle.parentElement;
    if (trackTitle.scrollWidth > container.clientWidth) {
        container.classList.add('marquee');
    } else {
        container.classList.remove('marquee');
    }
}

// 7. Play and Pause controls
function togglePlay() {
    if (isPlaying) {
        pauseAudio();
    } else {
        playAudio();
    }
}

function playAudio() {
    isPlaying = true;
    audio.play()
        .then(() => {
            playIcon.classList.add('hidden');
            pauseIcon.classList.remove('hidden');
            albumArtContainer.classList.add('playing');
            equalizer.classList.add('playing');
        })
        .catch(err => {
            console.warn("Audio autoplay blocked or loaded error: ", err);
            isPlaying = false;
            pauseAudio();
        });
}

function pauseAudio() {
    isPlaying = false;
    audio.pause();
    playIcon.classList.remove('hidden');
    pauseIcon.classList.add('hidden');
    albumArtContainer.classList.remove('playing');
    equalizer.classList.remove('playing');
}

// 8. Next and Previous Track Logic
function nextTrack() {
    if (activePlaylist.length === 0) return;

    if (isShuffle) {
        playShuffleTrack();
    } else {
        let newIndex = currentTrackIndex + 1;
        if (newIndex >= activePlaylist.length) {
            newIndex = 0; // loop back
        }
        loadTrack(newIndex);
    }
}

function prevTrack() {
    if (activePlaylist.length === 0) return;

    if (isShuffle) {
        playShuffleTrack(); // Select random track
    } else {
        let newIndex = currentTrackIndex - 1;
        if (newIndex < 0) {
            newIndex = activePlaylist.length - 1; // loop to end
        }
        loadTrack(newIndex);
    }
}

function playShuffleTrack() {
    if (activePlaylist.length <= 1) {
        loadTrack(0);
        return;
    }

    // Generate/refresh shuffle queue if exhausted
    if (shuffleQueue.length >= activePlaylist.length) {
        shuffleQueue = [];
    }

    // Keep track of indexes already played in the current shuffle session
    let randomIndex;
    let attempts = 0;
    
    do {
        randomIndex = Math.floor(Math.random() * activePlaylist.length);
        attempts++;
    } while ((randomIndex === currentTrackIndex || shuffleQueue.includes(randomIndex)) && attempts < 50);

    shuffleQueue.push(randomIndex);
    loadTrack(randomIndex);
}

// 9. Shuffle & Repeat Mode Toggles
function toggleShuffle() {
    isShuffle = !isShuffle;
    if (isShuffle) {
        shuffleBtn.classList.add('active');
        shuffleQueue = [currentTrackIndex]; // Start queue with current song
    } else {
        shuffleBtn.classList.remove('active');
        shuffleQueue = [];
    }
    saveSettings();
}

function toggleRepeat() {
    // Cycle: 'all' -> 'one' -> 'none' -> 'all'
    if (repeatState === 'all') {
        repeatState = 'one';
    } else if (repeatState === 'one') {
        repeatState = 'none';
    } else {
        repeatState = 'all';
    }
    updateRepeatButtonUI();
    saveSettings();
}

function updateRepeatButtonUI() {
    // SVG repeat badge representation
    const oldBadge = repeatBtn.querySelector('.repeat-badge');
    if (oldBadge) oldBadge.remove();

    if (repeatState === 'none') {
        repeatBtn.classList.remove('active');
        repeatBtn.title = "Repeat: Off";
    } else if (repeatState === 'all') {
        repeatBtn.classList.add('active');
        repeatBtn.title = "Repeat: All Tracks";
    } else if (repeatState === 'one') {
        repeatBtn.classList.add('active');
        repeatBtn.title = "Repeat: Current Track";
        
        // Add a small badge overlay showing "1"
        const badge = document.createElement('span');
        badge.className = 'repeat-badge';
        badge.textContent = '1';
        badge.style.position = 'absolute';
        badge.style.fontSize = '8px';
        badge.style.fontWeight = 'bold';
        badge.style.background = 'var(--primary-cyan)';
        badge.style.color = '#000';
        badge.style.padding = '0px 3px';
        badge.style.borderRadius = '50%';
        badge.style.transform = 'translate(10px, -10px)';
        repeatBtn.appendChild(badge);
    }
}

function handleTrackEnd() {
    if (repeatState === 'one') {
        // Repeat current track
        audio.currentTime = 0;
        playAudio();
    } else if (repeatState === 'all') {
        // Play next track
        nextTrack();
    } else {
        // 'none'
        if (isShuffle) {
            // Under shuffle, play next track until queue ends
            if (shuffleQueue.length < activePlaylist.length) {
                nextTrack();
            } else {
                // Done playing all
                pauseAudio();
                shuffleQueue = []; // reset
            }
        } else {
            // Normal sequential end checking
            if (currentTrackIndex < activePlaylist.length - 1) {
                nextTrack();
            } else {
                // End of playlist reached, stop
                pauseAudio();
                loadTrack(0, false); // Reload first track
            }
        }
    }
}

// 10. Time and Progress Bar Update Logic
function updateProgress() {
    if (!audio.duration) return;

    const currentTime = audio.currentTime;
    const duration = audio.duration;
    
    // Calculate percentage and update slider range value
    const progressPercent = (currentTime / duration) * 100;
    progressSlider.value = progressPercent;
    progressFill.style.width = `${progressPercent}%`;

    // Update visual numbers
    currentTimeEl.textContent = formatTime(currentTime);
}

function updateDuration() {
    if (audio.duration && !isNaN(audio.duration)) {
        totalDurationEl.textContent = formatTime(audio.duration);
    }
}

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
}

// Seeking controls
let isDraggingSlider = false;

function handleProgressInput(e) {
    isDraggingSlider = true;
    const value = e.target.value;
    progressFill.style.width = `${value}%`;
    
    // Preview time during drag
    if (audio.duration) {
        const targetTime = (value / 100) * audio.duration;
        currentTimeEl.textContent = formatTime(targetTime);
    }
}

function handleProgressChange(e) {
    isDraggingSlider = false;
    if (audio.duration) {
        const targetTime = (e.target.value / 100) * audio.duration;
        audio.currentTime = targetTime;
    }
}

// 11. Volume Controls
function handleVolumeInput(e) {
    const volumeVal = parseFloat(e.target.value);
    audio.volume = volumeVal;
    
    updateVolumeSliderUI(volumeVal);
    saveSettings();
}

function updateVolumeSliderUI(val) {
    volumeSlider.value = val;
    volumeFill.style.width = `${val * 100}%`;
    
    // Update mute icon states
    if (val === 0) {
        volumeHighIcon.classList.add('hidden');
        volumeMuteIcon.classList.remove('hidden');
    } else {
        volumeHighIcon.classList.remove('hidden');
        volumeMuteIcon.classList.add('hidden');
    }
}

function toggleMute() {
    if (audio.volume > 0) {
        prevVolume = audio.volume;
        audio.volume = 0;
        updateVolumeSliderUI(0);
    } else {
        audio.volume = prevVolume > 0 ? prevVolume : 0.7;
        updateVolumeSliderUI(audio.volume);
    }
    saveSettings();
}

// 12. Playlist Panel Logic
function togglePlaylistPanel() {
    playlistPanel.classList.toggle('collapsed');
    playlistToggleBtn.classList.toggle('active');
}

function renderPlaylist() {
    playlistList.innerHTML = '';
    
    if (activePlaylist.length === 0) {
        playlistList.innerHTML = `<div class="no-results">No tracks match search</div>`;
        trackCountEl.textContent = "0 Tracks";
        return;
    }

    trackCountEl.textContent = `${activePlaylist.length} Track${activePlaylist.length > 1 ? 's' : ''}`;

    activePlaylist.forEach((track, index) => {
        // Find index in parent trackList to display real index
        const originalIndex = trackList.findIndex(t => t.id === track.id);
        
        const item = document.createElement('div');
        item.className = 'playlist-item';
        item.setAttribute('data-id', track.id);
        item.setAttribute('data-index', index);
        
        item.innerHTML = `
            <div class="item-index">${String(originalIndex + 1).padStart(2, '0')}</div>
            <div class="item-thumbnail-wrapper">
                <img class="item-thumbnail" src="${track.cover}" alt="${track.title}">
            </div>
            <div class="item-info">
                <div class="item-title">${track.title}</div>
                <div class="item-artist">${track.artist}</div>
            </div>
            <div class="item-duration">${track.duration}</div>
        `;

        item.addEventListener('click', () => {
            loadTrack(index, true);
        });

        playlistList.appendChild(item);
    });
}

function updateActivePlaylistRow(originalIndex) {
    const items = playlistList.querySelectorAll('.playlist-item');
    items.forEach(item => {
        const id = parseInt(item.getAttribute('data-id'), 10);
        // If current track matches this item's track id, add active class
        if (activePlaylist[currentTrackIndex] && id === activePlaylist[currentTrackIndex].id) {
            item.classList.add('active');
            // Scroll element into view smoothly if overflowed
            item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
            item.classList.remove('active');
        }
    });
}

// 13. Search Logic
function toggleSearchPanel() {
    searchContainer.classList.toggle('hidden');
    searchToggleBtn.classList.toggle('active');
    
    if (!searchContainer.classList.contains('hidden')) {
        searchInput.focus();
    }
}

function handleSearch(e) {
    const query = e.target.value.toLowerCase().trim();
    
    if (query === '') {
        activePlaylist = [...trackList];
    } else {
        activePlaylist = trackList.filter(track => 
            track.title.toLowerCase().includes(query) || 
            track.artist.toLowerCase().includes(query)
        );
    }
    
    // Remember current active track ID
    const currentTrackId = trackList[currentTrackIndex]?.id;
    
    renderPlaylist();
    
    // Match current selection index in new filtered playlist
    if (currentTrackId) {
        const newIndex = activePlaylist.findIndex(t => t.id === currentTrackId);
        if (newIndex !== -1) {
            currentTrackIndex = newIndex;
            updateActivePlaylistRow();
        } else {
            // Current playing song is not in the filtered list
            // Just leave currentTrackIndex as is (or keep play active)
        }
    }
}

function clearSearch() {
    searchInput.value = '';
    activePlaylist = [...trackList];
    renderPlaylist();
    
    const currentTrackId = trackList[currentTrackIndex]?.id;
    if (currentTrackId) {
        currentTrackIndex = activePlaylist.findIndex(t => t.id === currentTrackId);
        updateActivePlaylistRow();
    }
}

// 14. Keyboard Controls
function handleKeyboardControls(e) {
    // Ignore keyboard shortcuts if user is typing in the search input
    if (document.activeElement === searchInput) {
        return;
    }

    switch (e.code) {
        case 'Space':
            e.preventDefault();
            togglePlay();
            break;
        case 'ArrowRight':
            if (e.ctrlKey) {
                nextTrack();
            } else {
                audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
            }
            break;
        case 'ArrowLeft':
            if (e.ctrlKey) {
                prevTrack();
            } else {
                audio.currentTime = Math.max(0, audio.currentTime - 5);
            }
            break;
        case 'ArrowUp':
            e.preventDefault();
            audio.volume = Math.min(1.0, audio.volume + 0.05);
            updateVolumeSliderUI(audio.volume);
            break;
        case 'ArrowDown':
            e.preventDefault();
            audio.volume = Math.max(0.0, audio.volume - 0.05);
            updateVolumeSliderUI(audio.volume);
            break;
        case 'KeyM':
            toggleMute();
            break;
        case 'KeyS':
            toggleShuffle();
            break;
        case 'KeyR':
            toggleRepeat();
            break;
    }
}
