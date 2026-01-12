const { createApp, ref, computed, onMounted } = Vue;

createApp({
    setup() {
        // --- BIẾN DỮ LIỆU ---
        const currentOperation = ref('add'); // 'add' hoặc 'sub'
        const number1 = ref(0);
        const number2 = ref(0);
        const userAnswer = ref('');
        const score = ref(0);
        const totalQuestions = ref(0);
        const correctAnswers = ref(0);
        const showResult = ref(false);
        const isCorrect = ref(false);
        const missingPosition = ref('c'); // 'a', 'b', hoặc 'c'
        
        // --- TÍNH TOÁN TỰ ĐỘNG ---
        const correctAnswer = computed(() => {
            const a = number1.value;
            const b = number2.value;
            if (currentOperation.value === 'add') {
                return a + b;
            } else {
                return a - b;
            }
        });
        
        const questionText = computed(() => {
            const a = number1.value;
            const b = number2.value;
            const op = currentOperation.value === 'add' ? '+' : '-';
            
            switch(missingPosition.value) {
                case 'a':
                    return `□ ${op} ${b} = ${correctAnswer.value}`;
                case 'b':
                    return `${a} ${op} □ = ${correctAnswer.value}`;
                case 'c':
                    return `${a} ${op} ${b} = □`;
            }
        });
        
        // --- HÀM XỬ LÝ ---
        const generateRandomNumbers = () => {
            // Số ngẫu nhiên từ 0-9
            let a = Math.floor(Math.random() * 10);
            let b = Math.floor(Math.random() * 10);
            
            // Đảm bảo không âm với phép trừ
            if (currentOperation.value === 'sub') {
                if (a < b) {
                    [a, b] = [b, a]; // Đổi chỗ nếu a < b
                }
            }
            
            number1.value = a;
            number2.value = b;
        };
        
        const generateNewQuestion = () => {
            // Reset
            userAnswer.value = '';
            showResult.value = false;
            
            // Tạo số ngẫu nhiên
            generateRandomNumbers();
            
            // Chọn vị trí ẩn ngẫu nhiên
            const positions = ['a', 'b', 'c'];
            missingPosition.value = positions[Math.floor(Math.random() * positions.length)];
            
            totalQuestions.value++;
        };
        
        const checkAnswer = () => {
            if (userAnswer.value === '') return;
            
            const userNum = parseInt(userAnswer.value);
            let expected;
            
            // Tìm đáp án đúng dựa vào vị trí ẩn
            switch(missingPosition.value) {
                case 'a':
                    expected = number1.value;
                    break;
                case 'b':
                    expected = number2.value;
                    break;
                case 'c':
                    expected = correctAnswer.value;
                    break;
            }
            
            // Kiểm tra
            isCorrect.value = userNum === expected;
            showResult.value = true;
            
            // Cập nhật điểm
            if (isCorrect.value) {
                score.value += 10;
                correctAnswers.value++;
            }
        };
        
        const nextQuestion = () => {
            generateNewQuestion();
        };
        
        const changeOperation = (op) => {
            currentOperation.value = op;
            generateNewQuestion();
        };
        
        const resetStats = () => {
            score.value = 0;
            totalQuestions.value = 0;
            correctAnswers.value = 0;
            generateNewQuestion();
        };
        
        const handleKeyPress = (e) => {
            if (e.key === 'Enter') {
                if (showResult.value) {
                    nextQuestion();
                } else {
                    checkAnswer();
                }
            }
        };
        
        // --- KHỞI ĐỘNG ---
        onMounted(() => {
            generateNewQuestion();
            window.addEventListener('keypress', handleKeyPress);
        });
        
        // --- TRẢ VỀ CHO TEMPLATE ---
        return {
            currentOperation,
            number1,
            number2,
            userAnswer,
            score,
            totalQuestions,
            correctAnswers,
            showResult,
            isCorrect,
            missingPosition,
            questionText,
            correctAnswer,
            generateNewQuestion,
            checkAnswer,
            nextQuestion,
            changeOperation,
            resetStats,
            handleKeyPress
        };
    },
    
    // --- TEMPLATE GIAO DIỆN ---
    template: `
    <div class="container">
        <!-- HEADER -->
        <header class="header">
            <h1>🧮 Toán Cơ Bản</h1>
            <p>Ôn tập phép cộng/trừ một chữ số</p>
        </header>
        
        <!-- THỐNG KÊ -->
        <div class="stats">
            <div class="stat">
                <div class="stat-label">Điểm</div>
                <div class="stat-value">{{ score }}</div>
            </div>
            <div class="stat">
                <div class="stat-label">Đúng</div>
                <div class="stat-value">{{ correctAnswers }}/{{ totalQuestions }}</div>
            </div>
            <div class="stat">
                <div class="stat-label">Tỉ lệ</div>
                <div class="stat-value">
                    {{ totalQuestions > 0 ? Math.round((correctAnswers/totalQuestions)*100) : 0 }}%
                </div>
            </div>
        </div>
        
        <!-- CHỌN PHÉP TÍNH -->
        <div class="operation-selector">
            <button 
                @click="changeOperation('add')"
                :class="{ active: currentOperation === 'add' }"
                class="op-btn"
            >
                Phép cộng (+)
            </button>
            <button 
                @click="changeOperation('sub')"
                :class="{ active: currentOperation === 'sub' }"
                class="op-btn"
            >
                Phép trừ (-)
            </button>
        </div>
        
        <!-- CÂU HỎI -->
        <div class="question-card">
            <div class="question">
                <h2>{{ questionText }}</h2>
            </div>
            
            <!-- Ô NHẬP ĐÁP ÁN -->
            <div class="answer-input-group">
                <input
                    type="number"
                    v-model="userAnswer"
                    placeholder="Nhập số..."
                    :disabled="showResult"
                    @keyup.enter="checkAnswer"
                    class="answer-input"
                    autofocus
                />
            </div>
            
            <!-- NÚT HÀNH ĐỘNG -->
            <div class="action-buttons">
                <button 
                    @click="checkAnswer"
                    :disabled="!userAnswer || showResult"
                    class="btn btn-check"
                >
                    ✅ Kiểm tra
                </button>
                <button 
                    @click="nextQuestion"
                    class="btn btn-next"
                >
                    ⏭️ Câu tiếp
                </button>
            </div>
            
            <!-- KẾT QUẢ -->
            <div v-if="showResult" class="result" :class="{ correct: isCorrect, wrong: !isCorrect }">
                <div v-if="isCorrect" class="result-correct">
                    <p>🎉 Chính xác! +10 điểm</p>
                    <small>(Nhấn Enter hoặc "Câu tiếp")</small>
                </div>
                <div v-else class="result-wrong">
                    <p>❌ Chưa đúng</p>
                    <p class="correct-answer">
                        Đáp án: <strong>{{ 
                            missingPosition === 'a' ? number1 :
                            missingPosition === 'b' ? number2 :
                            correctAnswer
                        }}</strong>
                    </p>
                </div>
            </div>
        </div>
        
        <!-- NÚT ĐIỀU KHIỂN -->
        <div class="control-buttons">
            <button @click="generateNewQuestion" class="btn-control">
                🎲 Bài mới
            </button>
            <button @click="resetStats" class="btn-control reset">
                🔄 Reset điểm
            </button>
        </div>
        
        <!-- HƯỚNG DẪN -->
        <div class="instructions">
            <p><strong>💡 Cách chơi:</strong></p>
            <ul>
                <li>Điền số thích hợp vào ô vuông (□)</li>
                <li>Số từ 0 đến 9</li>
                <li>Nhấn Enter để kiểm tra/tiếp tục</li>
                <li><strong>📱 PWA:</strong> Thêm vào màn hình chính để dùng như app</li>
            </ul>
        </div>
        
        <!-- FOOTER -->
        <footer class="footer">
            <p>Ứng dụng ôn thi Toán | Vue.js PWA | Dành cho học sinh</p>
        </footer>
    </div>
    `
}).mount('#app');