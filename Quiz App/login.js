// Initialize users
if(!localStorage.getItem('users')){
    localStorage.setItem('users', JSON.stringify([{username:'admin', password:'admin123', role:'admin'}]));
}

// ---------- Registration ----------
if(document.getElementById('register-btn')){
    document.getElementById('register-btn').addEventListener('click', ()=>{
        const username=document.getElementById('username').value.trim();
        const password=document.getElementById('password').value.trim();
        const msg=document.getElementById('register-msg');
        if(!username || !password){ msg.innerText="Enter username & password"; return; }
        let users=JSON.parse(localStorage.getItem('users'));
        if(users.find(u=>u.username===username)){ msg.innerText="Username already exists"; return; }
        users.push({username,password,role:'student'});
        localStorage.setItem('users',JSON.stringify(users));
        msg.style.color='green'; msg.innerText="Registered! Go to Login";
    });
}

// ---------- Login ----------
if(document.getElementById('login-btn')){
    document.getElementById('login-btn').addEventListener('click', ()=>{
        const username=document.getElementById('username').value.trim();
        const password=document.getElementById('password').value.trim();
        const role=document.getElementById('role').value;
        const msg=document.getElementById('login-msg');
        if(!username || !password || !role){ msg.innerText="Fill all fields"; return; }
        let users=JSON.parse(localStorage.getItem('users'));
        const user=users.find(u=>u.username===username && u.password===password && u.role===role);
        if(user){
            localStorage.setItem('currentUser',JSON.stringify(user));
            if(role==='admin') window.location.href='admin.html';
            else window.location.href='student.html';
        } else { msg.innerText="Invalid credentials"; }
    });
}
