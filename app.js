const $=s=>document.querySelector(s);
const projects={
  coursesync:{
    tag:'PRODUCT DEVELOPMENT · IN PROGRESS',title:'CourseSync',
    body:'<p>CourseSync grew from a problem I experienced as a university student: navigating deadlines, grades, course-specific rules and assignments across different platforms.</p><h3>The goal</h3><p>Students upload their course outlines and semester schedule, and CourseSync is designed to automatically turn those documents into an academic workspace.</p><h3>Core features in development</h3><ul><li>Document analysis for assignments, assessments, course policies and deadlines.</li><li>A calendar and a to-do list to help students stay organized.</li><li>Weighted grade and final-exam calculators that account for course-specific requirements.</li><li>Personalized study planning and a way to track small opportunities for marks.</li></ul><p><strong>Status:</strong> In development. I’m working on improving document extraction, structured analysis and automation accuracy.</p>'
  },
  schedule:{
    tag:'JAVA · HIGH SCHOOL CAPSTONE',title:'Automated High School Schedule Generator',
    body:'<p>I consulted teachers about timetable requirements and built a Java program to help automate a real high school scheduling problem.</p><h3>How it works</h3><ul><li>Reads student course selections, teaching assignments and classroom details from CSV files.</li><li>Generates individual schedules across an eight-period day, considering teachers, rooms, course preferences and alternate courses.</li><li>Checks for double-booking and flags unresolved scheduling conflicts.</li><li>Displays student schedules with semester breakdowns.</li></ul><h3>What I learned</h3><p>Building the system taught me to translate real-world requirements into program logic, manage multiple constraints, and test and debug a solution.</p><a class="solid dialog-link" href="https://github.com/sahasra-penumadu/Automated-High-School-Schedule-Generator-" target="_blank" rel="noopener noreferrer">View GitHub repository</a>'
  },
  livecase:{
    tag:'BUSINESS STRATEGY · LAURIER BU111 · FALL 2026',title:'Coca-Cola Laro Nights',
    body:'<p>As part of a team live case for Coca-Cola Canada Bottling Limited, I helped develop a growth strategy to turn brand familiarity into weekly consumption among Filipino Gen Z newcomers in Canada.</p><h3>Our recommendation</h3><p>Laro Nights would integrate Coca-Cola into recurring Filipino-Canadian basketball games, supported by community partnerships, local product availability, QR-code check-ins and rewards.</p><h3>My contribution</h3><ul><li>Analyzed customer needs, market opportunities and organizational capabilities.</li><li>Presented the team’s problem framing and Diamond-E analysis, identifying strengths and implementation constraints.</li><li>Contributed to the team’s pilot proposal, budgeting and performance projections.</li></ul><h3>Our modeled outcomes</h3><div class="case-metrics"><div><strong>+10%</strong><span>weekly-consumer growth objective</span></div><div><strong>2,500</strong><span>projected additional weekly consumers at broader scale</span></div><div><strong>13.9%</strong><span>modeled growth under team assumptions</span></div></div><p>Our team also estimated a $1,100 pilot budget and a target of 30 additional weekly consumers against an assumed baseline of 300. These are proposal targets and modeled projections, not measured results.</p><a class="solid dialog-link" href="assets/coca-cola-laro-nights.pdf" target="_blank" rel="noopener noreferrer">View full presentation (PDF)</a>'
  }
};
const dialog=$('#projectDialog');let lastFocus;
document.querySelectorAll('[data-project]').forEach(btn=>btn.addEventListener('click',()=>{
  const p=projects[btn.dataset.project];if(!p)return;lastFocus=btn;$('#dialogTag').textContent=p.tag;$('#dialogTitle').textContent=p.title;$('#dialogBody').innerHTML=p.body;dialog.showModal();$('#closeDialog').focus();
}));
$('#closeDialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener('close',()=>lastFocus?.focus());
