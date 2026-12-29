// Content of the free school check. To be reviewed by a teacher before it is shared.
export type Answer = 2 | 1 | 0; // on their own, with help, not yet
export type Task = { area: string; ask: string; how: string; show: "count" | "big" | "two" | "scene" | "shape" | "self" | "more" | "sound" | "letters" | "name" | "story"; practise: string };
export const LEVELS: Record<"r" | "1", { label: string; age: string; tasks: Task[] }> = {
  r: {
    label: "Grade R", age: "Turning 5 by 30 June",
    tasks: [
      { area: "Counting", ask: "Can your child count 3 mangoes?", how: "Let your child tap each mango once and say the number.", show: "count", practise: "Count real things together: spoons, steps, stones. Touch each one and say one number." },
      { area: "Comparing", ask: "Can your child show you the biggest fish?", how: "Say: “Which fish is the biggest?”", show: "big", practise: "Put three cups, shoes or leaves in a row. Ask which is biggest and which is smallest." },
      { area: "Listening", ask: "Can your child follow two instructions?", how: "Say both at once: “Clap your hands, then touch your nose.”", show: "two", practise: "Play a listening game. Give two small jobs at a time, such as “Fetch your shoes, then close the door.”" },
      { area: "Talking", ask: "Can your child tell you about this picture?", how: "Say: “What do you see? What is happening?” Any language is fine.", show: "scene", practise: "Look at one picture a day. Ask “What is happening?” and “What do you think comes next?”" },
      { area: "Hands", ask: "Can your child draw a circle?", how: "Give paper and a crayon. Your child can watch the line first.", show: "shape", practise: "Draw big circles in sand, with a finger or with a crayon. Tearing paper and rolling dough also help." },
      { area: "Independence", ask: "Can your child use the toilet and wash hands alone?", how: "Think about a normal day at home.", show: "self", practise: "Do the same steps in the same order every time, and let your child do the last step alone. Then the last two." },
    ],
  },
  "1": {
    label: "Grade 1", age: "Turning 6 by 30 June",
    tasks: [
      { area: "Counting", ask: "Can your child count 10 mangoes?", how: "Let your child tap each mango once and say the number.", show: "count", practise: "Count ten real things every day. Move each one aside as you count it." },
      { area: "Comparing", ask: "Can your child see which box has more?", how: "Say: “Which box has more balls?”", show: "more", practise: "Make two small piles of stones or beans. Ask which has more, then count to check." },
      { area: "Sounds", ask: "Can your child hear the first sound?", how: "Say: “Mango starts with mmm. What else here starts with mmm?”", show: "sound", practise: "Pick one sound a day. Find three things at home that start with it. Say the sound, not the letter name." },
      { area: "Letters", ask: "Can your child find the first letter of their name?", how: "Let your child tap the letter.", show: "letters", practise: "Write your child's name on a card. Trace the first letter with a finger and look for it on signs and boxes." },
      { area: "Hands", ask: "Can your child write their own name?", how: "Give paper and a pencil. It does not have to be neat.", show: "name", practise: "Write the name in light pencil for your child to trace. After a few days, leave out the last letter for your child to fill in." },
      { area: "Listening", ask: "Can your child retell a short story?", how: "Read the story aloud. Then ask: “What happened?”", show: "story", practise: "Tell a short story at bedtime. Ask what happened first, next and at the end. Use the language you speak at home." },
    ],
  },
};
export const ANSWERS: [Answer, string][] = [[2, "Yes, alone"], [1, "With some help"], [0, "Not yet"]];
