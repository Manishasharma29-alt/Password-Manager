const loginSection = document.getElementById("login-section");
const vaultSection = document.getElementById("vault-section");
const loginBtn = document.getElementById("login-btn");
const logoutBtn = document.getElementById("logout-btn");
const addBtn = document.getElementById("add-btn");
const generateBtn = document.getElementById("generate-btn");
const vaultList = document.getElementById("vault-list");

let masterPassword = "";

// --- Login ---
loginBtn.addEventListener("click", () => {
    const input = document.getElementById("master-password").value;
    if (!input) return alert("Enter master password");
    masterPassword = input;
    renderVault();
    loginSection.classList.add("hidden");
    vaultSection.classList.remove("hidden");
});

// --- Logout ---
logoutBtn.addEventListener("click", () => {
    masterPassword = "";
    vaultSection.classList.add("hidden");
    loginSection.classList.remove("hidden");
    document.getElementById("master-password").value = "";
    vaultList.innerHTML = "";
});

// --- Generate strong password ---
generateBtn.addEventListener("click", () => {
    const pwdInput = document.getElementById("password");
    pwdInput.value = generatePassword(16);
});

function generatePassword(length = 16) {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()-_=+";
    let pwd = "";
    for (let i = 0; i < length; i++) {
        pwd += charset[Math.floor(Math.random() * charset.length)];
    }
    return pwd;
}

// --- Vault handling ---
function saveVault(vault) {
    const vaultStr = JSON.stringify(vault);
    const encrypted = CryptoJS.AES.encrypt(vaultStr, masterPassword).toString();
    localStorage.setItem("vault", encrypted);
}

function loadVault() {
    const encrypted = localStorage.getItem("vault");
    if (!encrypted) return {};
    try {
        const decrypted = CryptoJS.AES.decrypt(encrypted, masterPassword).toString(CryptoJS.enc.Utf8);
        return decrypted ? JSON.parse(decrypted) : {};
    } catch {
        alert("Incorrect master password or corrupted vault.");
        logoutBtn.click();
        return {};
    }
}

function renderVault() {
    const vault = loadVault();
    vaultList.innerHTML = "";
    for (const site in vault) {
        const entry = vault[site];

        const li = document.createElement("li");
        li.className = "flex justify-between items-center bg-gray-100 px-3 py-2 rounded";

        li.innerHTML = `
            <div>
                <strong>${site}</strong><br>
                ${entry.username} | <span class="break-all">${entry.password}</span>
            </div>
            <div class="flex space-x-2">
                <button class="copy-btn bg-yellow-400 px-2 rounded hover:bg-yellow-500">📋</button>
                <button class="delete-btn bg-red-500 px-2 rounded hover:bg-red-600">🗑️</button>
            </div>
        `;

        // Copy password
        li.querySelector(".copy-btn").addEventListener("click", () => {
            navigator.clipboard.writeText(entry.password).then(() => {
                alert(`Password for ${site} copied to clipboard!`);
            });
        });

        // Delete entry
        li.querySelector(".delete-btn").addEventListener("click", () => {
            if (!confirm(`Delete entry for ${site}?`)) return;
            delete vault[site];
            saveVault(vault);
            renderVault();
        });

        vaultList.appendChild(li);
    }
}

// --- Add / Update Entry ---
addBtn.addEventListener("click", () => {
    const site = document.getElementById("site").value.trim();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!site || !username || !password) return alert("Fill all fields");

    const vault = loadVault();
    vault[site] = { username, password };
    saveVault(vault);
    renderVault();

    document.getElementById("site").value = "";
    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
});

