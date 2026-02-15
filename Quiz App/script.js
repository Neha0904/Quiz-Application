// -------------------- Default Questions --------------------
if(!localStorage.getItem('allQuestions')){
    const defaultQuestions = {
        aptitude:[
            {question:"If 5x + 3 = 23, then x = ?", option1:"3", option2:"4", option3:"5", option4:"6", answer:"option2"},
            {question:"Find next number: 2,4,8,16,?", option1:"18", option2:"24", option3:"32", option4:"64", answer:"option3"}
        ],
        pseudocode:[
            {question:"FOR i = 1 TO 10 represents?", option1:"Loop 1-10", option2:"Conditional", option3:"Function", option4:"Variable", answer:"option1"}
        ],
        verbal:[
            {question:"Choose correct spelling", option1:"Recieve", option2:"Receive", option3:"Receeve", option4:"Recive", answer:"option2"}
        ],
        reasoning:[
            {question:"Which shape completes pattern?", option1:"Circle", option2:"Triangle", option3:"Square", option4:"Hexagon", answer:"option3"}
        ]
    };
    localStorage.setItem('allQuestions',JSON.stringify(defaultQuestions));
}

let allQuestions=JSON.parse(localStorage.getItem('allQuestions'));

// -------------------- Admin Logic --------------------
if(document.getElementById('add-question')){
    const addBtn = document.getElementById('add-question');
    const updateBtn = document.getElementById('update-question');
    let editIndex = null, editCategory = null;

    addBtn.addEventListener('click', ()=>{
        const category=document.getElementById('category').value;
        const question=document.getElementById('question').value.trim();
        const option1=document.getElementById('option1').value.trim();
        const option2=document.getElementById('option2').value.trim();
        const option3=document.getElementById('option3').value.trim();
        const option4=document.getElementById('option4').value.trim();
        const answer=document.getElementById('answer').value;

        if(!category||!question||!option1||!option2||!option3||!option4||!answer){ alert("Fill all fields"); return; }

        if(!allQuestions[category]) allQuestions[category]=[];
        allQuestions[category].push({question,option1,option2,option3,option4,answer});
        localStorage.setItem('allQuestions',JSON.stringify(allQuestions));
        alert("Question added!");
        clearForm();
        displayQuestions();
    });

    updateBtn.addEventListener('click', ()=>{
        if(editCategory!==null && editIndex!==null){
            allQuestions[editCategory][editIndex] = {
                question: document.getElementById('question').value,
                option1: document.getElementById('option1').value,
                option2: document.getElementById('option2').value,
                option3: document.getElementById('option3').value,
                option4: document.getElementById('option4').value,
                answer: document.getElementById('answer').value
            };
            localStorage.setItem('allQuestions',JSON.stringify(allQuestions));
            alert("Question updated!");
            clearForm();
            displayQuestions();
            addBtn.style.display='inline-block';
            updateBtn.style.display='none';
        }
    });

    function clearForm(){
        document.getElementById('category').value='';
        document.getElementById('question').value='';
        document.getElementById('option1').value='';
        document.getElementById('option2').value='';
        document.getElementById('option3').value='';
        document.getElementById('option4').value='';
        document.getElementById('answer').value='';
        editIndex = null;
        editCategory = null;
    }

    function displayQuestions(){
        const listDiv=document.getElementById('questions-list');
        listDiv.innerHTML='';
        for(const cat in allQuestions){
            const catDiv = document.createElement('div');
            catDiv.innerHTML=`<h3>${cat.toUpperCase()}</h3>`;
            allQuestions[cat].forEach((q,index)=>{
                const qDiv=document.createElement('div');
                qDiv.innerHTML=`${index+1}. ${q.question} <br>
                1:${q.option1} | 2:${q.option2} | 3:${q.option3} | 4:${q.option4} | Correct: ${q.answer}
                <button onclick="editQuestion('${cat}',${index})" style="background:#f39c12;">Edit</button>
                <button onclick="deleteQuestion('${cat}',${index})" style="background:#e74c3c;">Delete</button>`;
                catDiv.appendChild(qDiv);
            });
            listDiv.appendChild(catDiv);
        }
    }

    displayQuestions();

    window.editQuestion=(cat,index)=>{
        editIndex=index;
        editCategory=cat;
        const q=allQuestions[cat][index];
        document.getElementById('category').value=cat;
        document.getElementById('question').value=q.question;
        document.getElementById('option1').value=q.option1;
        document.getElementById('option2').value=q.option2;
        document.getElementById('option3').value=q.option3;
        document.getElementById('option4').value=q.option4;
        document.getElementById('answer').value=q.answer;
        addBtn.style.display='none';
        updateBtn.style.display='inline-block';
    }

    window.deleteQuestion=(cat,index)=>{
        if(confirm("Are you sure?")){
            allQuestions[cat].splice(index,1);
            localStorage.setItem('allQuestions',JSON.stringify(allQuestions));
            displayQuestions();
        }
    }

    document.getElementById('logout-btn').addEventListener('click', ()=>{
        localStorage.removeItem('currentUser');
        window.location.href='login.html';
    });
}

// -------------------- Student Quiz Logic --------------------
if(document.getElementById('start-quiz')){
    const quizContainer=document.getElementById('quiz-container');
    const nextBtn=document.getElementById('next-btn');
    const prevBtn=document.getElementById('prev-btn');
    const submitBtn=document.getElementById('submit-btn');
    const result=document.getElementById('result');
    const questionText=document.getElementById('question-text');
    const optionsDiv=document.getElementById('options');
    const timerDiv=document.getElementById('timer');
    const logoutBtn=document.getElementById('logout-btn');

    let quizQuestions=[], currentIndex=0, score=0, userAnswers=[], timer, timeLeft=30;

    document.getElementById('start-quiz').addEventListener('click', ()=>{
        const cat=document.getElementById('quiz-category').value;
        if(!cat){ alert("Select category"); return; }
        quizQuestions = allQuestions[cat] || [];
        if(quizQuestions.length===0){ alert("No questions"); return; }
        quizContainer.style.display='block';
        currentIndex=0; score=0; userAnswers=Array(quizQuestions.length).fill(null);
        submitBtn.style.display='none';
        showQuestion();
    });

    function startTimer(){
        clearInterval(timer);
        timeLeft=30;
        timerDiv.innerText=`Time: ${timeLeft}s`;
        timer=setInterval(()=>{
            timeLeft--;
            timerDiv.innerText=`Time: ${timeLeft}s`;
            if(timeLeft<=0){ saveAnswer(); nextQuestion(); }
        },1000);
    }

    function showQuestion(){
        startTimer();
        const q=quizQuestions[currentIndex];
        questionText.innerText=`${currentIndex+1}. ${q.question}`;
        optionsDiv.innerHTML='';
        ['option1','option2','option3','option4'].forEach(opt=>{
            const label=document.createElement('label');
            label.className='option';
            label.innerHTML=`<input type="radio" name="option" value="${opt}"> ${q[opt]}`;
            if(userAnswers[currentIndex]===opt) label.querySelector('input').checked=true;
            label.addEventListener('click',()=>showFeedback(opt,q));
            optionsDiv.appendChild(label);
        });
        prevBtn.style.display=currentIndex===0?'none':'inline-block';
        nextBtn.style.display=currentIndex===quizQuestions.length-1?'none':'inline-block';
        submitBtn.style.display=currentIndex===quizQuestions.length-1?'inline-block':'none';
    }

    function showFeedback(selected,q){
        [...optionsDiv.children].forEach(opt=>{
            opt.classList.remove('correct','wrong');
            const val=opt.querySelector('input').value;
            if(val===q.answer) opt.classList.add('correct');
            else if(val===selected && val!==q.answer) opt.classList.add('wrong');
        });
    }

    function saveAnswer(){
        const selected=document.querySelector('input[name="option"]:checked');
        userAnswers[currentIndex]=selected?selected.value:null;
    }

    function nextQuestion(){ saveAnswer(); if(currentIndex<quizQuestions.length-1){ currentIndex++; showQuestion(); } }
    function prevQuestion(){ saveAnswer(); if(currentIndex>0){ currentIndex--; showQuestion(); } }

    function submitQuiz(){
        saveAnswer(); clearInterval(timer); score=0;
        quizQuestions.forEach((q,i)=>{ if(userAnswers[i]===q.answer) score++; });
        quizContainer.style.display='none';
        result.innerText=`Quiz Completed! Score: ${score}/${quizQuestions.length}`;
    }

    nextBtn.addEventListener('click',nextQuestion);
    prevBtn.addEventListener('click',prevQuestion);
    submitBtn.addEventListener('click',submitQuiz);

    logoutBtn.addEventListener('click', ()=>{
        localStorage.removeItem('currentUser');
        window.location.href='login.html';
    });
}
