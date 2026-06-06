const chatBox = document.getElementById("chatBox");
const input = document.getElementById("messageInput");
const typing = document.getElementById("typing");
const historyList = document.getElementById("historyList");
const welcomeScreen = document.getElementById("welcomeScreen");

let chatHistory =
JSON.parse(localStorage.getItem("chatHistory")) || [];

renderHistory();

input.addEventListener("keydown", function(e){
  if(e.key==="Enter"){
    sendMessage();
  }
});

function addMessage(text,type){

  welcomeScreen.style.display="none";
  chatBox.style.display="block";

  const div=document.createElement("div");

  div.classList.add("message");
  div.classList.add(type);

  div.innerText=text;

  chatBox.appendChild(div);

  chatBox.scrollTop=chatBox.scrollHeight;
}

async function sendMessage(){

  const message=input.value.trim();

  if(!message) return;

  addMessage(message,"user");

  saveHistory(message);

  input.value="";

  typing.style.display="block";

  try{

    const res=await fetch(
      "http://localhost:3000/chat",
      {
        method:"POST",
        headers:{
          "Content-Type":"application/json"
        },
        body:JSON.stringify({message})
      }
    );

    const data=await res.json();

    typing.style.display="none";

    addMessage(data.reply,"bot");

  }catch(error){

    typing.style.display="none";

    addMessage(
      "Server connection failed.",
      "bot"
    );
  }
}

function quickPrompt(text){
  input.value=text;
  sendMessage();
}

function newChat(){

  chatBox.innerHTML="";

  welcomeScreen.style.display="flex";
  chatBox.style.display="none";
}

function saveHistory(message){

  chatHistory.unshift(message);

  chatHistory=[...new Set(chatHistory)];

  if(chatHistory.length>20){
    chatHistory.pop();
  }

  localStorage.setItem(
    "chatHistory",
    JSON.stringify(chatHistory)
  );

  renderHistory();
}

function renderHistory(){

  historyList.innerHTML="";

  chatHistory.forEach(chat=>{

    const div=document.createElement("div");

    div.className="history-item";

    div.innerText=chat;

    div.onclick=()=>{
      input.value=chat;
    };

    historyList.appendChild(div);
  });
}

function searchChats(){

  const term=
  document.getElementById("searchInput")
  .value
  .toLowerCase();

  const items=
  document.querySelectorAll(".history-item");

  items.forEach(item=>{

    item.style.display=
    item.innerText.toLowerCase().includes(term)
    ? "block"
    : "none";
  });
}