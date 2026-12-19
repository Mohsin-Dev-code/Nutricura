// Prices are in PKR, in the same order as the weights.
const weights = ["250g", "500g", "1kg"];
const products = [
  {id:0, name:"Chia Seeds", category:"Seeds", prices:[450,850,1600], best:true,
    description:"Tiny black seeds that form a soft gel when soaked. Stir into milk for overnight pudding.", benefits:"Fibre and plant-based omega-3 fats.", life:"12 months"},
  {id:1, name:"Pumpkin Seeds", category:"Seeds", prices:[550,1050,2000], best:true,
    description:"Hulled green kernels with a gentle crunch. Toast lightly for soups and salads.", benefits:"Magnesium and plant protein.", life:"6 months"},
  {id:2, name:"Sunflower Seeds", category:"Seeds", prices:[300,570,1100],
    description:"Mild, shelled kernels for homemade granola or fresh bread.", benefits:"Vitamin E and unsaturated fats.", life:"6 months"},
  {id:3, name:"Flax Seeds", category:"Seeds", prices:[250,480,900],
    description:"Whole brown seeds with a nutty finish. Grind a spoonful just before adding to porridge.", benefits:"Fibre and plant-based omega-3 fats.", life:"12 months"},
  {id:4, name:"Sesame Seeds", category:"Seeds", prices:[320,600,1150],
    description:"Ivory seeds for fresh naan, homemade tahini and chutneys.", benefits:"Copper and unsaturated fats.", life:"6 months"},
  {id:5, name:"Almonds", category:"Fruits", prices:[850,1650,3200], best:true,
    description:"Whole, skin-on almonds with a firm bite. Slice over kheer or enjoy by the handful.", benefits:"Vitamin E, fibre and protein.", life:"6 months"},
  {id:6, name:"Walnuts", category:"Fruits", prices:[750,1450,2800],
    description:"Rich, earthy walnut kernels for banana bread and salads.", benefits:"Plant-based omega-3 fats.", life:"3 months"},
  {id:7, name:"Cashews", category:"Fruits", prices:[950,1850,3600], best:true,
    description:"Buttery whole cashews that blend into a smooth paste for creamy curries.", benefits:"Copper and magnesium.", life:"6 months"},
  {id:8, name:"Pistachios", category:"Fruits", prices:[1100,2150,4200],
    description:"In-shell pistachios with bright green kernels. Shell and chop for kulfi.", benefits:"Protein, fibre and vitamin B6.", life:"6 months"},
  {id:9, name:"Raisins", category:"Fruits", prices:[350,650,1250],
    description:"Chewy dried grapes to fold into rice dishes, biscuits or trail mix.", benefits:"Potassium and carbohydrates.", life:"9 months"},
  {id:10, name:"Dates", category:"Fruits", prices:[500,950,1800],
    description:"Soft, caramel-like dates. Remove the stones before blending into shakes.", benefits:"Fibre and potassium.", life:"6 months"},
  {id:11, name:"Dried Apricots", category:"Fruits", prices:[600,1150,2200],
    description:"Tangy, golden apricots for compotes, chutneys and afternoon snacks.", benefits:"Fibre and provitamin A.", life:"6 months"}
];
