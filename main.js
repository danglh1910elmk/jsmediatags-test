// Make sure jsmediatags is available
const jsmediatags = window.jsmediatags;

const player = {
    // ... (keep your other properties like NEXT, PREV, etc.)

    playlist: document.querySelector(".playlist"),
    songTitle: document.querySelector(".song-title"),
    audio: document.querySelector("#audio"),
    cdThumb: document.querySelector(".cd-thumb"),
    togglePlayBtn: document.querySelector(".btn-toggle-play"),

    // ... (all your other querySelectors)

    // 1. Start with a simple array of file paths
    songPaths: [
        "./musics/EmSeVuiThoiMa.mp3",
        "./musics/KeoBonMua.mp3",
        "./musics/ThichEmNhungMaKhoanYeu.mp3",
        "./musics/Kho Báu (with Rhymastic).mp3",
        "./musics/NÉT.mp3",
        "./musics/Yêu Em Dài Lâu - Yêu 5.mp3",
    ],

    // This will hold the fully populated song objects later
    songs: [],
    currentIndex: 0,
    isPlaying: false,

    // 2. Create a helper function to read tags using Promises
    getSongTags(file) {
        return new Promise((resolve, reject) => {
            jsmediatags.read(file, {
                onSuccess: (tag) => {
                    resolve(tag);
                },
                onError: (error) => {
                    reject(error);
                },
            });
        });
    },

    // 3. Main function to build the playlist from file paths
    async buildPlaylist() {
        console.log("Building playlist from local files...");
        const songPromises = this.songPaths.map(async (path, index) => {
            try {
                // Fetch the mp3 file as a Blob
                const response = await fetch(path);
                if (!response.ok) {
                    throw new Error(
                        `HTTP error! status: ${response.status} for ${path}`
                    );
                }
                const fileBlob = await response.blob();

                // Read the metadata tags from the Blob
                const tags = await this.getSongTags(fileBlob);

                // Handle the cover art
                let coverArtUrl = "./assets/default-covert-art-1.jpg"; // A fallback image
                const picture = tags.tags.picture;
                if (picture) {
                    const blob = new Blob([new Uint8Array(picture.data)], {
                        type: picture.format,
                    });
                    coverArtUrl = URL.createObjectURL(blob);
                }

                // Construct the final song object
                return {
                    id: index,
                    name: tags.tags.title || "Unknown Title",
                    artist: tags.tags.artist || "Unknown Artist",
                    album: tags.tags.album || "Unknown Album",
                    path: path,
                    coverArtUrl: coverArtUrl,
                };
            } catch (error) {
                console.error(`Failed to process song: ${path}`, error);
                // Return a default object so the playlist doesn't break
                return {
                    id: index,
                    name: path.split("/").pop().replace(".mp3", ""), // Filename as fallback
                    artist: "Unknown Artist",
                    path: path,
                    coverArtUrl: "./assets/default-covert-art-1.jpg",
                };
            }
        });

        // Wait for all the song processing to complete
        this.songs = await Promise.all(songPromises);
        console.log("Playlist built successfully:", this.songs);
    },

    // 4. Function to start the player after the playlist is ready
    async start() {
        // Build the playlist first
        await this.buildPlaylist();

        // Once the playlist is built, load the first song and render the UI
        if (this.songs.length > 0) {
            this.loadCurrentSong();
            this.renderPlaylist();
        }

        // Now, you can attach all your event handlers
        this.handleEvents();
    },

    loadCurrentSong() {
        const currentSong = this.songs[this.currentIndex];
        this.songTitle.textContent = currentSong.name;
        this.cdThumb.style.backgroundImage = `url('${currentSong.coverArtUrl}')`;
        this.audio.src = currentSong.path;
    },

    renderPlaylist() {
        const html = this.songs
            .map((song, index) => {
                return `
                <div class="song ${
                    index === this.currentIndex ? "active" : ""
                }" data-index="${index}">
                    <div class="thumb" style="background-image: url('${
                        song.coverArtUrl
                    }')"></div>
                    <div class="body">
                        <h3 class="title">${song.name}</h3>
                        <p class="author">${song.artist}</p>
                    </div>
                    <div class="option">
                        <i class="fas fa-ellipsis-h"></i>
                    </div>
                </div>
            `;
            })
            .join("");
        this.playlist.innerHTML = html;
    },

    handleEvents() {
        // ... put all your btn-toggle-play, btn-next, etc. event listeners here
        // For example:
        this.togglePlayBtn.onclick = () => {
            if (this.isPlaying) {
                this.audio.pause();
            } else {
                this.audio.play();
            }
        };
        // etc.
    },
};

// 5. Kick everything off!
player.start();
