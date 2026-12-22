// Relationships and birth information come from family recollections.
const family = {
  thomas: {name:"Thomas Robinson", role:"Dad", born:"March 18, 1971", parents:["jim","brenda"], partner:"jewel",
    story:"Thomas was born in Troy, New York, to Jim and Brenda Robinson. Two years and nine days later, Jewel was born in the same city.",
    question:"Dad, if we walked around Troy together, where would you take me first?"},
  jewel: {name:"Jewel Robinson", role:"Mom", born:"March 27, 1973", maiden:"Gilbert", parents:["marty","judy","rolf"], partner:"thomas",
    story:"Jewel was born in Troy, New York. Her maiden name was Gilbert. Judy is her mother, Marty is her dad, and Rolf is her biological father.",
    question:"Mom, what do you remember most about birthdays in March?"},
  jim: {name:"Jim Robinson", role:"Father", child:"thomas", story:"Jim is Thomas’s father. He and Brenda are the grandparents on Dad’s side of our family.",
    question:"Dad, is there something you say that sounds just like Jim?"},
  brenda: {name:"Brenda Robinson", role:"Mother", child:"thomas", story:"Brenda is Thomas’s mother and our grandmother on Dad’s side of the family.",
    question:"Dad, what could always make Brenda laugh?"},
  marty: {name:"Marty Gilbert", role:"Dad", child:"jewel", story:"Marty is Jewel’s dad. The Gilbert name was Jewel’s, too, before she became a Robinson.",
    question:"Mom, what’s a little thing Marty did that you still remember?"},
  judy: {name:"Judy Gilbert", role:"Mother", child:"jewel", story:"Judy is Jewel’s mother and our grandmother on Mom’s side of the family.",
    question:"Mom, what’s a story about Judy that you’d like us to pass along?"},
  rolf: {name:"Rolf Gunderson", role:"Biological father", child:"jewel", story:"Rolf is Jewel’s biological father. He and Marty each have their own place in our family tree.",
    question:"Mom, what would you like future generations to know about Rolf?"}
};
