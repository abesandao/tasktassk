document.addEventListener('DOMContentLoaded', () => {

    // =========================================================
    // タスク管理 API ロジック (CRUD) - グローバル変数定義
    // =========================================================
    const API_URL = 'http://localhost:8080/api/tasks';
    const taskList = document.getElementById('task-list');
    const taskForm = document.getElementById('task-form');
    const taskDescriptionInput = document.getElementById('task-description');

    // --- C: Create (タスクの追加) ---
    taskForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const description = taskDescriptionInput.value.trim();
        if (!description) return;

        const newTask = {
            description: description,
            completed: false
        };

        try {
            await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newTask)
            });

            taskDescriptionInput.value = '';
            fetchAndRenderTasks();
        } catch (error) {
            console.error('タスクの追加に失敗しました:', error);
            alert('タスクの追加に失敗しました。サーバーを確認してください。');
        }
    });


    // --- R: Read (タスク一覧の取得と表示) ---
    function createTaskItem(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.dataset.id = task.id;

        const content = document.createElement('div');
        content.className = 'task-content';
        content.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
            <span class="task-description">${task.description}</span>
        `;

        const deleteButton = document.createElement('button');
        deleteButton.className = 'delete-button';
        deleteButton.textContent = '×';
        deleteButton.onclick = () => deleteTask(task.id);

        li.appendChild(content);
        li.appendChild(deleteButton);

        // 完了状態切り替えのリスナー
        content.querySelector('.task-checkbox').addEventListener('change', () => toggleTaskCompleted(task));

        return li;
    }

    async function fetchAndRenderTasks() {
        taskList.innerHTML = '<li>読み込み中...</li>';

        try {
            const response = await fetch(API_URL);
            const tasks = await response.json();

            taskList.innerHTML = '';

            if (tasks.length === 0) {
                taskList.innerHTML = '<li>🎉 タスクはありません！</li>';
                return;
            }

            tasks.forEach(task => {
                taskList.appendChild(createTaskItem(task));
            });

        } catch (error) {
            console.error('タスクの取得に失敗しました:', error);
            taskList.innerHTML = '<li>サーバー接続エラー。Spring Bootアプリケーションが起動しているか確認してください。</li>';
        }
    }


    // --- U: Update (完了状態の切り替え) ---
    async function toggleTaskCompleted(task) {
        const updatedTask = {
            description: task.description,
            completed: !task.completed
        };

        try {
            await fetch(`${API_URL}/${task.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedTask)
            });

            fetchAndRenderTasks();
        } catch (error) {
            console.error('タスクの更新に失敗しました:', error);
            alert('タスクの更新に失敗しました。');
        }
    }


    // --- D: Delete (タスクの削除) ---
    async function deleteTask(taskId) {
        if (!confirm('本当にこのタスクを削除しますか？')) {
            return;
        }

        try {
            await fetch(`${API_URL}/${taskId}`, {
                method: 'DELETE',
            });

            fetchAndRenderTasks();
        } catch (error) {
            console.error('タスクの削除に失敗しました:', error);
            alert('タスクの削除に失敗しました。');
        }
    }


    // =========================================================
    // ポモドーロタイマーのロジック
    // =========================================================

    const WORK_TIME = 25 * 60; // 25分を秒で
    const BREAK_TIME = 5 * 60; // 5分を秒で

    let timerTime = WORK_TIME;
    let isRunning = false;
    let isWorkMode = true; // true: 作業, false: 休憩
    let timerInterval = null;

    // DOM要素を変数に格納 (DOMContentLoaded内なので確実に取得できる)
    const timerDisplay = document.getElementById('timer-display');
    const timerLabel = document.getElementById('timer-label');
    const startPauseBtn = document.getElementById('start-pause-btn');
    const resetBtn = document.getElementById('reset-btn');

    // --- ユーティリティ関数 ---
    function formatTime(seconds) {
        const min = Math.floor(seconds / 60);
        const sec = seconds % 60;
        return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
    }

    function updateDisplay() {
        timerDisplay.textContent = formatTime(timerTime);
        timerLabel.textContent = isWorkMode ?
            `集中時間 (${formatTime(timerTime)})` :
            `休憩時間 (${formatTime(timerTime)})`;
    }

    // --- タイマーコアロジック ---
    function tick() {
        timerTime--;
        updateDisplay();

        if (timerTime <= 0) {
            clearInterval(timerInterval);
            isRunning = false;

            // モードを切り替え
            isWorkMode = !isWorkMode;

            // 次のモードの時間をセット
            timerTime = isWorkMode ? WORK_TIME : BREAK_TIME;
            updateDisplay();

            startPauseBtn.textContent = 'スタート';

            // アラート通知
            const nextModeText = isWorkMode ? "集中時間" : "休憩時間";
            alert(`${isWorkMode ? "休憩時間" : "集中時間"}が終了しました！ ${nextModeText}に入りましょう！`);
        }
    }

    // --- コントロール関数 ---
    function startPauseTimer() {
        if (isRunning) {
            // 一時停止
            clearInterval(timerInterval);
            startPauseBtn.textContent = 'スタート';
        } else {
            // スタート/再開
            timerInterval = setInterval(tick, 1000);
            startPauseBtn.textContent = '一時停止';
        }
        isRunning = !isRunning;
    }

    function resetTimer() {
        clearInterval(timerInterval);
        isRunning = false;
        isWorkMode = true;
        timerTime = WORK_TIME;
        updateDisplay();
        startPauseBtn.textContent = 'スタート';
    }

    // --- イベントリスナー ---
    startPauseBtn.addEventListener('click', startPauseTimer);
    resetBtn.addEventListener('click', resetTimer);


    // 初期化処理の呼び出し
    fetchAndRenderTasks();
    updateDisplay();
});