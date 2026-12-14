const taskInput = document.getElementById("taskInput");
const addButton = document.getElementById("addButton");
const taskList = document.getElementById("taskList");
const progressText = document.getElementById("progressText");
const progressCircle = document.getElementById("progressCircle");
const progressCount = document.getElementById("progressCount");
const categoryInput = document.getElementById("categoryInput");
const priorityInput = document.getElementById("priorityInput");
const deadlineInput = document.getElementById("deadlineInput");
const editModal = document.getElementById("editModal");
const editTaskInput = document.getElementById("editTaskInput");
const editCategoryInput = document.getElementById("editCategoryInput");
const editPriorityInput = document.getElementById("editPriorityInput");
const editDeadlineInput = document.getElementById("editDeadlineInput");
const cancelEditButton = document.getElementById("cancelEditButton");
const saveEditButton = document.getElementById("saveEditButton");

let editingTask = null;
function updateProgress(){
    const allTasks = taskList.querySelectorAll("input[type='checkbox']");
    const total = allTasks.length;

    let completed = 0;
    allTasks.forEach(function(checkbox){
        if(checkbox.checked){
            completed++;
        }
    });
    const percent = total === 0
        ? 0
        : Math.round((completed/total)*100);

     progressText.textContent = percent + "%";
     progressCircle.style.background =
        `conic-gradient(
        var(--accent-color, #548fb5) ${percent}%,
        #e1edf4 ${percent}%
        )`;
        progressCount.textContent =
            completed + "/" + total + "タスク完了";
}
addButton.addEventListener("click",function(){
    const task = taskInput.value.trim();
    const category = categoryInput.value;
    const priority = priorityInput.value;
    const deadline = deadlineInput.value;

    if(task === ""){
        return;
    }
    const li = document.createElement("li");
    li.dataset.task = task;
    li.dataset.category = category;
    li.dataset.priority = priority;
    li.dataset.deadline = deadline;
    //li.textContent=task;
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";

    const taskText = document.createElement("span");
    taskText.textContent = 
        task + 
        "【" + category + "】" +
        " 優先度: " + priority + 
        " 締切 " + (deadline || "なし");

    checkbox.addEventListener("change",function(){
        if(checkbox.checked){
            taskText.style.textDecoration = "line-through";
        } else {
            taskText.style.textDecoration = "none";
        }

        updateProgress();
        saveTasks();
        renderCalendar();
    });

    li.appendChild(checkbox);
    li.appendChild(taskText);
    li.appendChild(createEditButton(li));
    li.appendChild(createDeleteButton(li));
    //li.appendChild(document.createTextNode("" + task));
    taskList.appendChild(li);
    taskInput.value = "";
    updateProgress();
    saveTasks();
    renderCalendar();
});

// 現在の日付と時刻を更新する
function updateClock(){
    const now = new Date();

    document.getElementById("currentDate").textContent = now.toLocaleDateString("ja-JP",{
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "short"
    });
    document.getElementById("currentTime").textContent = now.toLocaleTimeString("ja-JP",{
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    });
}
updateClock();
setInterval(updateClock,1000);

// 雪を表示する領域を取得
const snowContainer = document.getElementById("snowContainer");

// 雪を30個作成する
for(let i = 0; i < 30; i++){
    const snow = document.createElement("div");
    snow.className = "snowflake";
    const size = Math.random() * 4 + 2;
    snow.style.width = size + "px";
    snow.style.height = size + "px";
    snow.style.left = Math.random() * 100 + "%";
    snow.style.opacity = Math.random() * 0.7 + 0.3;
    snow.style.animationDuration = Math.random() * 6 + 4 + "s";
    snow.style.animationDelay = Math.random() * 10 + "s";
    snowContainer.appendChild(snow);
}

// 季節によって背景を変更する
function updateSeasonTheme(){
    const today = new Date();
    const month = today.getMonth() + 1;
    const day = today.getDate();
    const header = document.querySelector(".app-header");

if(month === 12 && day <= 25){
    header.style.backgroundImage = 'url("images/christmas.webp")';
    document.body.dataset.theme = "christmas";
} else if(month === 12 || month === 1 || month === 2){
    header.style.backgroundImage = 'url("images/winter.webp")';
    document.body.dataset.theme = "winter";
} else if(month >= 3 && month <= 5){
    header.style.backgroundImage = 'url("images/spring.webp")';
    document.body.dataset.theme = "spring";
} else if(month >= 6 && month <= 8){
    header.style.backgroundImage = 'url("images/summer.webp")';
    document.body.dataset.theme = "summer";
} else {
    header.style.backgroundImage = 'url("images/autumn.webp")';
    document.body.dataset.theme = "autumn";
}
}
updateSeasonTheme();

// タスクを保存する
function saveTasks(){
    const tasks = [];
    taskList.querySelectorAll("li").forEach(function(li){
        const checkbox = li.querySelector("input");
        const taskText = li.querySelector("span");
        
        tasks.push({
            text: taskText.textContent,
            task: li.dataset.task,
            category: li.dataset.category,
            priority: li.dataset.priority,
            deadline: li.dataset.deadline,
            completed: checkbox.checked
        });
    });
    localStorage.setItem("dailyFlowTasks",JSON.stringify(tasks));
}

// 保存したタスクを復元する
function loadTasks(){
    const saved = localStorage.getItem("dailyFlowTasks");

    if (!saved){
        return;
    }

    const tasks = JSON.parse(saved);

    tasks.forEach(function(task){
        const li = document.createElement("li");
        const oldData = task.text.match(
            /^(.*?)\s*[\[【](.*?)[\]】]\s*優先度[：:]?\s*(.*?)\s*締切\s*(.*)$/
        );
        li.dataset.task = task.task ?? (oldData ? oldData[1] : task.text);
        li.dataset.category = task.category ?? (oldData ? oldData[2] : "");
        li.dataset.priority = task.priority ?? (oldData ? oldData[3] : "");
        li.dataset.deadline = task.deadline ?? (oldData && oldData[4] !== "なし" ? oldData[4] : "");

        const checkbox =document.createElement("input");
        const taskText = document.createElement("span");

        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        taskText.textContent = task.text;

        if (checkbox.checked){
            taskText.style.textDecoration ="line-through";
        }
        checkbox.addEventListener("change",function(){
            taskText.style.textDecoration =
                checkbox.checked ? "line-through" : "none";

                updateProgress();
                saveTasks();
        });
        li.appendChild(checkbox);
        li.appendChild(taskText);
        li.appendChild(createEditButton(li));
        li.appendChild(createDeleteButton(li));
        taskList.appendChild(li);
    });
    updateProgress();
}
loadTasks();

// 削除ボタンを作成する
function createDeleteButton(li){
    const deleteButton = document.createElement("button");

    deleteButton.textContent = "🗑️";
    deleteButton.className = "delete-button";

    deleteButton.addEventListener("click",function(){
        li.remove();
        updateProgress();
        saveTasks();
        renderCalendar();
    });
    return deleteButton;
}

//編集ボタンを作成する
function createEditButton(li){
    const editButton = document.createElement("button");

    editButton.textContent = "✎";
    editButton.className = "edit-button";
    editButton.title = "タスクを編集";

    editButton.addEventListener("click",function(){
        editTask(li);
    });
    return editButton;
}

//タスクを編集する
function editTask(li){
    editingTask = li;

    editTaskInput.value = li.dataset.task;
    editCategoryInput.value = li.dataset.category;
    editPriorityInput.value = li.dataset.priority;
    editDeadlineInput.value = li.dataset.deadline;

    editModal.style.display = "flex";
}
cancelEditButton.addEventListener("click",function(){
    editModal.style.display = "none";
    editingTask = null;
});
saveEditButton.addEventListener("click",function(){
    if (!editingTask || editTaskInput.value.trim() === ""){
        return;
    }
    editingTask.dataset.task = editTaskInput.value.trim();
    editingTask.dataset.category = editCategoryInput.value;
    editingTask.dataset.priority = editPriorityInput.value;
    editingTask.dataset.deadline = editDeadlineInput.value;

    const taskText = editingTask.querySelector("span");

    taskText.textContent =
        editingTask.dataset.task +
        "[" + editingTask.dataset.category + "]" +
        " 優先度: " + editingTask.dataset.priority +
        " 締切 " + (editingTask.dataset.deadline || "なし");

    saveTasks();
    renderCalendar();

    editModal.style.display = "none";
    editingTask = null;
});

// カレンダー機能
const calendarGrid = document.getElementById("calendarGrid");
const calendarTitle = document.getElementById("calendar-Title");
const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");
const calendarToday = new Date();

let currentYear = calendarToday.getFullYear();
let currentMonth = calendarToday.getMonth();

// カレンダーを表示する
function renderCalendar(){
    calendarGrid.innerHTML ="";
    calendarTitle.textContent =
    currentYear + "年" +
    (currentMonth + 1) + "月";

    const firstDay = new Date(
        currentYear,currentMonth,1
    ).getDay();
    
    const lastDate = new Date(
        currentYear,currentMonth + 1,0
    ).getDate();

//月初までの空白マス
for(let i = 0; i < firstDay; i++){
    const empty = document.createElement("div");
    empty.className = "calendar-day empty";
    calendarGrid.appendChild(empty);
}

// 日付のマスを作成
for(let day = 1; day <= lastDate; day++){
    const cell = document.createElement("div");
    cell.className = "calendar-day";
    cell.textContent = day;

    // 今日の日付を強調する
    if(
        currentYear === calendarToday.getFullYear() &&
        currentMonth === calendarToday.getMonth() &&
        day === calendarToday.getDate()
    ){
        cell.classList.add("today");
    }

    // カレンダーの日付を作成
    const dateString =
    currentYear + "-" +
    String(currentMonth + 1).padStart(2,"0") + "-" +
    String(day).padStart(2,"0");
    const tasks = taskList.querySelectorAll("li");

    tasks.forEach(function(task){
        if(task.dataset.deadline === dateString){
            const event = document.createElement("div");

            event.className = "calendar-task";

// カテゴリー別に色分けする
if(task.dataset.category === "勉強"){
    event.classList.add("study");
}else if(task.dataset.category === "仕事"){
    event.classList.add("work");
}else if(task.dataset.category === "プライベート"){
    event.classList.add("private");
}
            event.textContent = task.dataset.task;

            // 完了済タスクの表示
            if(task.querySelector("input[type='checkbox']").checked){
                event.classList.add("completed");
            }

            // カレンダーからタスクを編集する
            event.addEventListener("click",function(){
                editTask(task);
            });
            cell.appendChild(event);
        }
    });

    // 日付をクリックすると締切日を入力する
    cell.addEventListener("click",function(e){
        if(e.target.closest(".calendar-task")){
            return;
        }

        deadlineInput.value = dateString;
        taskInput.focus();
    });
    calendarGrid.appendChild(cell);
}
}

// 前の月へ移動
prevMonth.addEventListener("click",function(){
    currentMonth--;

    if(currentMonth < 0){
        currentMonth = 11;
        currentYear--;
    }
    renderCalendar();
});

// 次の月へ移動
nextMonth.addEventListener("click",function(){
    currentMonth++;

    if(currentMonth > 11){
        currentMonth = 0;
        currentYear++;
    }
    renderCalendar();
});

// カレンダーの初期表示
renderCalendar();

// 集中モード
const timerDisplay = document.getElementById("timerDisplay");
const timerLabel = document.getElementById("timerLabel");

//let timerSeconds = 5; // 動作テスト
let timerSeconds = 25 * 60;
let selectedMinutes = 25;
let timerInterval = null;

// タイマーの表示を更新する
function updateTimerDisplay(){
    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;

    timerDisplay.textContent =
    String(minutes).padStart(2,"0") + ":" +
    String(seconds).padStart(2,"0");

// 円形ゲージの残量を更新する
const progress = (timerSeconds / (selectedMinutes * 60)) * 100;

document.getElementById("timerCircle").style.setProperty(
    "--timer-progress",
    progress + "%"
);
}

//タイマーを開始する
document.getElementById("startTimer").addEventListener("click",function(){
    if(!audioContext){
        audioContext = new AudioContext();
    }
    audioContext.resume();

    if(timerInterval !== null || timerSeconds <= 0){
        return;
    }
    timerInterval = setInterval(function(){
        timerSeconds--;
        updateTimerDisplay();

        if(timerSeconds <= 0){
            clearInterval(timerInterval);
            timerInterval = null;

            playTimerSound();
            timerLabel.textContent = "お疲れ様！時間になりました。";
        }
    }, 1000);
});

// タイマーを一時停止する
document.getElementById("pauseTimer").addEventListener("click",function(){
    clearInterval(timerInterval);
    timerInterval = null;
});

//タイマーをリセットする
document.getElementById("resetTimer").addEventListener("click",function(){
    clearInterval(timerInterval);
    timerInterval = null;
    timerSeconds = selectedMinutes * 60;
    updateTimerDisplay();
});

// タイマーのモードを切り替える
function setTimerMode(minutes,label){
    clearInterval(timerInterval);
    timerInterval = null;

    selectedMinutes = minutes;
    timerSeconds = minutes *60;
    timerLabel.textContent = label;

    updateTimerDisplay();
}

// 集中25分
document.getElementById("focus25").addEventListener("click",function(){
    setTimerMode(25,"集中時間");
});

// 休憩5分
document.getElementById("break5").addEventListener("click",function(){
    setTimerMode(5,"休憩時間");
});

// 長休憩15分
document.getElementById("break15").addEventListener("click",function(){
    setTimerMode(15,"長休憩時間");
});

// 選択中のタイマーモードを強調する
const modeButtons = document.querySelectorAll(".focus-modes button");

modeButtons.forEach(function(button){
    button.addEventListener("click",function(){

        modeButtons.forEach(function(btn){
            btn.classList.remove("active");
        });
        button.classList.add("active");
    });
});

// 音声の準備
let audioContext = null;

// 通知音を鳴らす
function playTimerSound(){
   if(!audioContext)return;

    const notes = [523.25,659.25,783.99];

    notes.forEach(function(note, index){
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = note;

        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        const start = audioContext.currentTime + index * 0.3;
        gain.gain.setValueAtTime(0.15,start);
        gain.gain.exponentialRampToValueAtTime(0.001,start + 0.5);

        oscillator.start(start);
        oscillator.stop(start + 0.5);
    });
}

// 集中サウンドの設定
const soundButtons = document.querySelectorAll(".sound-options button");
const soundVolume = document.getElementById("soundVolume");
const volumeText = document.getElementById("volumeText");

const focusAudio = new Audio();

let selectedSound = "rain";

focusAudio.src = "sounds/rain.mp3";
focusAudio.loop = true;
focusAudio.volume = 0.5;

//環境音を切り替える
soundButtons.forEach(function(button){
    button.addEventListener("click",function(){

        soundButtons.forEach(function(btn){
            btn.classList.remove("active");
        });
        button.classList.add("active");
        focusAudio.pause();
        selectedSound = button.dataset.sound;
        focusAudio.src = "sounds/" + selectedSound + ".mp3";
    });
});

// 初期状態では雨音を選択
soundButtons[0].classList.add("active");

// 集中サウンドを再生する
document.getElementById("playSound").addEventListener("click",function(){
    focusAudio.play().catch(function(error){
        console.error(error);
    });
});

// 集中サウンドを停止する
document.getElementById("stopSound").addEventListener("click",function(){
    focusAudio.pause();
    focusAudio.currentTime = 0;
});

// 音量を調整する
soundVolume.addEventListener("input",function(){
    focusAudio.volume = soundVolume.value / 100;
    volumeText.textContent = soundVolume.value + "%";
});

// テーマを切り替える
const themeButtons = document.querySelectorAll(".theme-options button");

function applyTheme(theme){
    document.body.dataset.theme = theme;

    const header = document.querySelector(".app-header");

    if(theme === "auto"){
    updateSeasonTheme();
} else if(theme === "spring"){
    header.style.backgroundImage = 'url("images/spring.webp")';
} else if(theme === "summer"){
    header.style.backgroundImage = 'url("images/summer.webp")';
} else if(theme === "autumn"){
    header.style.backgroundImage = 'url("images/autumn.webp")';
} else if(theme === "winter"){
    header.style.backgroundImage = 'url("images/winter.webp")';
} else if(theme === "christmas"){
    header.style.backgroundImage = 'url("images/christmas.webp")';
} else if(theme === "dark"){
    header.style.backgroundImage = 'url("images/focus.webp")';
} else {
    header.style.backgroundImage = "none";
}
    themeButtons.forEach(function(button){
        button.classList.toggle("active",button.dataset.theme === theme);
    });
    localStorage.setItem("dailyFlowTheme",theme);
}
themeButtons.forEach(function(button){
    button.addEventListener("click",function(){
        applyTheme(button.dataset.theme);
    });
});

// 保存したテーマを復元する
applyTheme(localStorage.getItem("dailyFlowTheme") || "auto");

// ナビゲーションの移動機能
document.querySelectorAll(".navigation button").forEach(function(button){
    button.addEventListener("click", function(){
        const target = document.getElementById(button.dataset.target);

        if(target){
            target.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    });
});