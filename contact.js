const form = find("form");
validate(form);
form.onsubmit = event=>{
  event.preventDefault();
  const [name,email,message] = form.elements;
  const body = message.value+"\n\n"+name.value+"\n"+email.value;
  find("#draft").innerHTML = '<p><a><u>Open draft in your email app →</u></a></p>';
  find("#draft a").href = "mailto:hello@nutricura.example?subject=NutriCura%20enquiry&body="+encodeURIComponent(body);
};
form.oninput = ()=>find("#draft").textContent="";
