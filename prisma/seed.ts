import "dotenv/config";
import { prisma } from "../src/server/db/client";

const PROCRASTINATION_PASSAGE_A = `Procrastination — delaying a task despite knowing the delay will make things
worse — is often dismissed as simple laziness. Psychological research suggests
something more specific is going on: procrastination is primarily an emotional
regulation problem, not a time-management one. When a task feels boring,
anxiety-inducing, or ambiguous, the brain seeks short-term relief by switching
to something more immediately rewarding, even when the person fully intends to
return to the original task later.`;

const PROCRASTINATION_PASSAGE_B = `This explains why simply scheduling more time rarely fixes chronic
procrastination. A person who avoids a task because it triggers self-doubt
will likely avoid it again tomorrow, regardless of how much time is blocked
off in their calendar. Interventions that reduce the emotional discomfort
associated with starting — breaking a task into a smaller, less intimidating
first step, or simply lowering the stakes of that first attempt — tend to be
more effective than willpower-based advice.`;

const PROCRASTINATION_PASSAGE_C = `Procrastination also has a well-documented cost beyond missed deadlines.
Studies tracking student stress levels across a semester found that habitual
procrastinators reported lower stress early in a term but significantly
higher stress and lower-quality work as deadlines approached — a pattern
researchers describe as trading short-term comfort for long-term cost. Over
time, this cycle can reinforce the very anxiety that triggered the avoidance
in the first place, making each subsequent task feel more threatening than it
otherwise would.`;

const ACCOMMODATION_TRANSCRIPT = `Good afternoon, Housing Services, this is Marcus speaking. How can I help?

Hi, I'm calling about booking accommodation for the September intake. I'm an
international student, so I wanted to check the process.

Sure — international students can apply as soon as they receive their offer
letter. You'll need your student ID number, which is on that letter, and a
form of photo ID. The application itself is done online, but I can talk you
through the options now if that helps.

That would be great, thank you.

We have three main options. The first is Elm Court, which is catered — meals
are included — and it's the closest to the main campus, about a five-minute
walk. That one's popular, so it tends to fill up fastest. The second is
Birchwood House, which is self-catered with a shared kitchen for every six
students, and it's about a fifteen-minute walk from campus, or five minutes
by the free shuttle bus. The third option, Riverside Flats, is self-contained
studio apartments — most expensive, but you'd have your own kitchen and
bathroom.

I think Birchwood House sounds right for me. What's the deposit?

The deposit for Birchwood House is 250 pounds, refundable at the end of your
tenancy assuming there's no damage. That needs to be paid within two weeks of
receiving your offer to secure the room.

Got it. And is there a curfew or anything like that?

No curfew, but the main entrance is card-access only after 11 p.m. for
security. You'll get your access card during welcome week, which starts the
Monday before term begins.

Perfect, thank you for your help.

You're welcome. I'll email you the application link now — just search your
inbox for "Housing Services" if you don't see it in the next few minutes.`;

const READING_PASSAGE = `Vertical farming — growing crops in stacked layers inside controlled indoor
environments — has moved from a niche experiment to a fast-growing industry over
the last decade. Proponents argue that stacking crops vertically allows a single
building to produce as much food as many hectares of traditional farmland, while
using a fraction of the water. Because the growing environment is fully enclosed,
farmers can control temperature, humidity, and light with precision, which means
crops can be harvested year-round regardless of the season outside.

Critics, however, point out that the technology is not yet a simple substitute for
open-field agriculture. The artificial lighting required to grow plants indoors
consumes large amounts of electricity, and unless that electricity comes from
renewable sources, the carbon savings from reduced transport can be cancelled out
by higher energy use. Vertical farms have also tended to focus on a narrow range
of crops — mostly leafy greens and herbs — because staple crops such as wheat and
rice require far more space and light per calorie produced to be economically
viable indoors.

Even so, several cities have begun integrating vertical farms into their food
supply chains, particularly for restaurants and supermarkets that value freshness
and shorter delivery distances. Singapore, a country with very little arable land,
has invested heavily in the technology as part of a national strategy to grow more
of its own food locally. Whether vertical farming becomes a mainstream part of
global agriculture will likely depend on how quickly the cost of renewable
electricity continues to fall.`;

const LISTENING_TRANSCRIPT = `Good morning, everyone, and welcome to the campus library orientation. My name is
Priya, and I'll be showing you around today. Let's start with opening hours: the
main library is open from 8 a.m. to 10 p.m. on weekdays, and from 10 a.m. to 6
p.m. on weekends. During the exam period, those hours are extended, and the
building stays open 24 hours from the second week of May.

If you need to borrow a book, you'll need your student card — undergraduate
students can borrow up to eight items at a time, for a period of three weeks.
Postgraduate students can borrow up to fifteen items for four weeks. Renewals can
be done online, as long as no one else has requested the item.

The quiet study zone is located on the third floor, and mobile phones must be
switched to silent there. If you prefer to work in a group, the second floor has
bookable study rooms — you can reserve a room for up to two hours through the
library website. Finally, if you ever can't find a book on the shelf, our
enquiry desk on the ground floor can order it from another campus library, usually
within two working days.`;

async function main() {
  const readingTest = await prisma.test.upsert({
    where: { slug: "vertical-farming-reading-practice-1" },
    create: {
      title: "Vertical Farming — Reading Practice 1",
      slug: "vertical-farming-reading-practice-1",
      description: "An Academic-style passage on vertical farming with 5 questions.",
      module: "ACADEMIC",
      difficulty: "band-6-7",
      durationMins: 15,
      status: "PUBLISHED",
      isDiagnostic: true,
      sections: {
        create: [
          {
            skill: "READING",
            order: 1,
            title: "Reading Passage 1",
            instructions: "Read the passage and answer questions 1–5.",
            passages: {
              create: [{ title: "The Rise of Vertical Farming", body: READING_PASSAGE, order: 1 }],
            },
          },
        ],
      },
    },
    update: { isDiagnostic: true },
  });

  const readingSection = await prisma.testSection.findFirstOrThrow({
    where: { testId: readingTest.id },
    include: { passages: true },
  });
  const readingPassageId = readingSection.passages[0].id;

  const readingQuestions = await prisma.question.findMany({ where: { testSectionId: readingSection.id } });
  if (readingQuestions.length === 0) {
    await prisma.question.create({
      data: {
        testSectionId: readingSection.id,
        passageId: readingPassageId,
        type: "TRUE_FALSE_NOT_GIVEN",
        order: 1,
        prompt: "Vertical farms can produce crops at any time of year.",
        correctAnswer: { value: "true" },
        explanation:
          "The passage states farmers can control the environment, so crops \"can be harvested year-round regardless of the season outside.\"",
        options: {
          create: [
            { label: "True", value: "true", order: 1 },
            { label: "False", value: "false", order: 2 },
            { label: "Not Given", value: "not given", order: 3 },
          ],
        },
      },
    });
    await prisma.question.create({
      data: {
        testSectionId: readingSection.id,
        passageId: readingPassageId,
        type: "TRUE_FALSE_NOT_GIVEN",
        order: 2,
        prompt: "Vertical farming always produces lower carbon emissions than traditional farming.",
        correctAnswer: { value: "false" },
        explanation:
          "The passage says carbon savings \"can be cancelled out by higher energy use\" if electricity isn't renewable — so it's not always lower.",
        options: {
          create: [
            { label: "True", value: "true", order: 1 },
            { label: "False", value: "false", order: 2 },
            { label: "Not Given", value: "not given", order: 3 },
          ],
        },
      },
    });
    await prisma.question.create({
      data: {
        testSectionId: readingSection.id,
        passageId: readingPassageId,
        type: "MULTIPLE_CHOICE",
        order: 3,
        prompt: "According to the passage, why have vertical farms mostly grown leafy greens and herbs?",
        correctAnswer: { value: "b" },
        explanation:
          "The passage explains staple crops \"require far more space and light per calorie produced to be economically viable indoors.\"",
        options: {
          create: [
            { label: "They sell for a higher price than staple crops.", value: "a", order: 1 },
            { label: "Staple crops need more space and light per calorie to grow indoors.", value: "b", order: 2 },
            { label: "Restaurants only request leafy greens.", value: "c", order: 3 },
            { label: "Leafy greens do not need artificial lighting.", value: "d", order: 4 },
          ],
        },
      },
    });
    await prisma.question.create({
      data: {
        testSectionId: readingSection.id,
        passageId: readingPassageId,
        type: "MULTIPLE_CHOICE",
        order: 4,
        prompt: "Why has Singapore invested in vertical farming, according to the passage?",
        correctAnswer: { value: "c" },
        explanation: "The passage links Singapore's investment to having \"very little arable land.\"",
        options: {
          create: [
            { label: "To reduce electricity costs.", value: "a", order: 1 },
            { label: "To export food to neighbouring countries.", value: "b", order: 2 },
            { label: "It has very little land suitable for farming.", value: "c", order: 3 },
            { label: "To create jobs in the technology sector.", value: "d", order: 4 },
          ],
        },
      },
    });
    await prisma.question.create({
      data: {
        testSectionId: readingSection.id,
        passageId: readingPassageId,
        type: "SENTENCE_COMPLETION",
        order: 5,
        prompt:
          "Complete the sentence using ONE WORD from the passage: The future of vertical farming may depend on the falling cost of ______ electricity.",
        correctAnswer: { value: "renewable", acceptable: ["renewable"] },
        explanation: "The final sentence refers to \"the cost of renewable electricity continu[ing] to fall.\"",
      },
    });
  }

  const listeningTest = await prisma.test.upsert({
    where: { slug: "library-orientation-listening-practice-1" },
    create: {
      title: "Library Orientation — Listening Practice 1",
      slug: "library-orientation-listening-practice-1",
      description: "A short campus orientation talk with 5 questions.",
      difficulty: "band-5-6",
      durationMins: 10,
      status: "PUBLISHED",
      isDiagnostic: true,
      sections: {
        create: [
          {
            skill: "LISTENING",
            order: 1,
            title: "Section 1",
            instructions: "Listen to the talk and answer questions 1–5.",
            audios: {
              create: [
                {
                  title: "Library Orientation (demo — audio not yet uploaded)",
                  url: "/audio/library-orientation-demo.mp3",
                  transcript: LISTENING_TRANSCRIPT,
                  order: 1,
                },
              ],
            },
          },
        ],
      },
    },
    update: { isDiagnostic: true },
  });

  const listeningSection = await prisma.testSection.findFirstOrThrow({
    where: { testId: listeningTest.id },
    include: { audios: true },
  });
  const listeningAudioId = listeningSection.audios[0].id;

  const listeningQuestions = await prisma.question.findMany({ where: { testSectionId: listeningSection.id } });
  if (listeningQuestions.length === 0) {
    await prisma.question.create({
      data: {
        testSectionId: listeningSection.id,
        audioId: listeningAudioId,
        type: "NOTE_COMPLETION",
        order: 1,
        prompt: "Complete the note: The library is open until ______ p.m. on weekdays.",
        correctAnswer: { value: "10", acceptable: ["10", "ten"] },
        explanation: "Priya says the library \"is open from 8 a.m. to 10 p.m. on weekdays.\"",
      },
    });
    await prisma.question.create({
      data: {
        testSectionId: listeningSection.id,
        audioId: listeningAudioId,
        type: "MULTIPLE_CHOICE",
        order: 2,
        prompt: "How many items can an undergraduate student borrow at one time?",
        correctAnswer: { value: "b" },
        explanation: "\"undergraduate students can borrow up to eight items at a time.\"",
        options: {
          create: [
            { label: "Fifteen", value: "a", order: 1 },
            { label: "Eight", value: "b", order: 2 },
            { label: "Three", value: "c", order: 3 },
            { label: "Four", value: "d", order: 4 },
          ],
        },
      },
    });
    await prisma.question.create({
      data: {
        testSectionId: listeningSection.id,
        audioId: listeningAudioId,
        type: "SHORT_ANSWER",
        order: 3,
        prompt: "Which floor is the quiet study zone on?",
        correctAnswer: { value: "third", acceptable: ["third", "3rd", "3"] },
        explanation: "\"The quiet study zone is located on the third floor.\"",
      },
    });
    await prisma.question.create({
      data: {
        testSectionId: listeningSection.id,
        audioId: listeningAudioId,
        type: "MULTIPLE_CHOICE",
        order: 4,
        prompt: "How long can a group study room be booked for?",
        correctAnswer: { value: "c" },
        explanation: "\"you can reserve a room for up to two hours.\"",
        options: {
          create: [
            { label: "One hour", value: "a", order: 1 },
            { label: "Ninety minutes", value: "b", order: 2 },
            { label: "Two hours", value: "c", order: 3 },
            { label: "Four hours", value: "d", order: 4 },
          ],
        },
      },
    });
    await prisma.question.create({
      data: {
        testSectionId: listeningSection.id,
        audioId: listeningAudioId,
        type: "SHORT_ANSWER",
        order: 5,
        prompt: "How many working days does it usually take to order a book from another campus library?",
        correctAnswer: { value: "two", acceptable: ["two", "2"] },
        explanation: "\"our enquiry desk...can order it from another campus library, usually within two working days.\"",
      },
    });
  }

  await prisma.writingPrompt.upsert({
    where: { id: "seed-academic-task-2-technology" },
    create: {
      id: "seed-academic-task-2-technology",
      module: "ACADEMIC",
      type: "ACADEMIC_TASK_2",
      title: "Technology and Face-to-Face Communication",
      prompt:
        "Some people believe that modern technology, such as smartphones and social media, has made it easier for people to communicate. Others believe it has made real, face-to-face communication less common and less meaningful.\n\nDiscuss both views and give your own opinion.\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
      minWords: 250,
      status: "PUBLISHED",
    },
    update: {},
  });

  await prisma.writingPrompt.upsert({
    where: { id: "seed-academic-task-1-library-usage" },
    create: {
      id: "seed-academic-task-1-library-usage",
      module: "ACADEMIC",
      type: "ACADEMIC_TASK_1",
      title: "University Library Usage by Format",
      prompt:
        "The table below shows the percentage of university library visits that involved borrowing print books, using digital resources, or attending a study room, in 2010 and 2024.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\n| Activity | 2010 | 2024 |\n|---|---|---|\n| Borrowing print books | 68% | 22% |\n| Using digital resources | 19% | 71% |\n| Attending a study room | 13% | 7% |\n\nWrite at least 150 words.",
      minWords: 150,
      status: "PUBLISHED",
    },
    update: {},
  });

  await prisma.writingPrompt.upsert({
    where: { id: "seed-general-task-1-noise-complaint" },
    create: {
      id: "seed-general-task-1-noise-complaint",
      module: "GENERAL_TRAINING",
      type: "GENERAL_TASK_1",
      title: "Letter to a Neighbour About Noise",
      prompt:
        "You live in an apartment building. Recently, the noise from a neighbour's apartment has been disturbing you late at night.\n\nWrite a letter to your neighbour. In your letter:\n- explain the situation\n- describe how it has been affecting you\n- suggest what you would like your neighbour to do\n\nWrite at least 150 words. You do NOT need to write your own address.",
      minWords: 150,
      status: "PUBLISHED",
    },
    update: {},
  });

  await prisma.speakingPrompt.upsert({
    where: { id: "seed-speaking-part1-hobbies" },
    create: {
      id: "seed-speaking-part1-hobbies",
      part: "PART_1",
      topic: "Hobbies and free time",
      followUps: [
        "What do you like to do in your free time?",
        "Have your hobbies changed since you were a child?",
        "Do you prefer hobbies you do alone or with other people?",
        "Is it important for people to have hobbies? Why?",
      ],
      status: "PUBLISHED",
    },
    update: {},
  });

  await prisma.speakingPrompt.upsert({
    where: { id: "seed-speaking-part2-skill" },
    create: {
      id: "seed-speaking-part2-skill",
      part: "PART_2",
      topic: "A skill you would like to learn",
      cueCardText:
        "Describe a skill you would like to learn.\n\nYou should say:\n- what the skill is\n- how you would learn it\n- how long it would take to learn\n\nand explain why you want to learn this skill.",
      followUps: [],
      status: "PUBLISHED",
    },
    update: {},
  });

  await prisma.speakingPrompt.upsert({
    where: { id: "seed-speaking-part3-learning" },
    create: {
      id: "seed-speaking-part3-learning",
      part: "PART_3",
      topic: "Learning skills in society",
      followUps: [
        "Do you think it's more important for schools to teach practical skills or academic knowledge?",
        "How has technology changed the way people learn new skills?",
        "Do you think some skills will become less useful in the future because of automation?",
        "Should adults continue learning new skills throughout their lives? Why?",
      ],
      status: "PUBLISHED",
    },
    update: {},
  });

  const achievements = [
    { key: "first-test", title: "First Test", description: "Complete your first practice test", icon: "🎯" },
    { key: "streak-7", title: "7-Day Streak", description: "Study 7 days in a row", icon: "🔥" },
    { key: "first-band-7", title: "First Band 7", description: "Score an estimated band 7 or higher", icon: "🏆" },
    { key: "speaking-10", title: "10 Speaking Tests", description: "Complete 10 AI speaking evaluations", icon: "🎤" },
    { key: "writing-20", title: "20 Essays Completed", description: "Submit 20 pieces of writing", icon: "✍️" },
    { key: "vocab-100", title: "500 Words Reviewed", description: "Review 100 vocabulary words", icon: "📚" },
  ];
  for (const a of achievements) {
    await prisma.achievement.upsert({ where: { key: a.key }, create: a, update: a });
  }

  const grammarLessons = [
    {
      slug: "present-perfect-vs-past-simple",
      category: "Tenses",
      title: "Present Perfect vs. Past Simple",
      content: `Many IELTS candidates lose marks by confusing these two tenses.

Use the Past Simple for actions completed at a specific time in the past:
"I visited London in 2019." "She finished the report yesterday."

Use the Present Perfect for actions with a connection to the present — no
specific time is given, or the action's result still matters now:
"I have visited London three times." "She has finished the report" (it's
done now, ready to submit).

A common mistake: adding a specific past time word to the Present Perfect.
Wrong: "I have visited London in 2019."
Right: "I visited London in 2019." or "I have visited London before."

For IELTS Writing Task 2, the Present Perfect is especially useful when
discussing trends that started in the past and continue now: "Over the last
decade, the use of smartphones has increased dramatically."`,
      status: "PUBLISHED" as const,
    },
    {
      slug: "articles-a-an-the",
      category: "Articles",
      title: "A, An, and The",
      content: `Article mistakes are one of the most common grammar errors in IELTS Writing,
even at higher band levels.

Use "a/an" for a non-specific, singular, countable noun the first time you
mention it: "A new policy was introduced." Use "an" before a vowel sound,
not just a vowel letter: "an hour" (silent h) but "a university" (starts
with a "y" sound).

Use "the" when both writer and reader know exactly which thing is being
discussed — often the second time something is mentioned: "A new policy was
introduced. The policy aims to reduce traffic." Also use "the" for unique
things ("the internet", "the environment") and superlatives ("the most
effective solution").

Do not use an article with plural or uncountable nouns used in a general
sense: "Governments should invest in education" (not "the education").`,
      status: "PUBLISHED" as const,
    },
    {
      slug: "conditionals-for-argument-essays",
      category: "Conditionals",
      title: "Conditionals for Argument Essays",
      content: `Conditional sentences let you discuss cause and effect precisely — valuable
for Task 2 essays that ask you to weigh consequences.

First conditional (real future possibility): "If governments raise fuel
taxes, more people will use public transport."

Second conditional (hypothetical/unlikely present or future): "If public
transport were free, more people would choose it over driving." Note: use
"were" for all subjects in formal writing, not "was".

Third conditional (hypothetical past — did not happen): "If the city had
invested in cycling infrastructure earlier, congestion would not have
become so severe."

Mixing conditional forms incorrectly (e.g. "If I would have more time, I
will study more") is a frequent Grammatical Range error — keep the if-clause
and main clause tenses matched to the conditional type you intend.`,
      status: "PUBLISHED" as const,
    },
    {
      slug: "passive-voice-academic-writing",
      category: "Passive Voice",
      title: "Passive Voice in Academic Writing",
      content: `The passive voice ("is done" rather than "someone does it") is common in
IELTS Academic Writing Task 1 and formal Task 2 paragraphs, because it lets
you focus on the action or result rather than who performed it.

Structure: object + a form of "be" + past participle.
Active: "Researchers conducted the study in 2020."
Passive: "The study was conducted in 2020."

Passive voice is especially useful in Task 1 when describing a process or
chart where the "doer" is unknown or unimportant: "The raw material is
heated to 200°C, then cooled rapidly."

Overusing the passive voice throughout an entire essay can sound stiff.
Strong IELTS responses mix active and passive sentences, choosing passive
specifically when it makes the sentence clearer or more appropriately formal.`,
      status: "PUBLISHED" as const,
    },
    {
      slug: "relative-clauses",
      category: "Relative Clauses",
      title: "Relative Clauses for Complex Sentences",
      content: `Relative clauses (using who, which, that, whose, where) let you combine
ideas into one sentence — a direct way to raise your Grammatical Range score.

Defining relative clauses (no commas) identify which noun you mean:
"Students who study consistently tend to score higher." Removing the clause
changes the meaning.

Non-defining relative clauses (with commas) add extra information:
"The IELTS test, which is taken by millions of people each year, assesses
four skills." Removing the clause does not change who/what is being
discussed.

Common error: using "which" for people instead of "who/that": wrong —
"Students which study hard..."; right — "Students who study hard...".

Try combining two simple sentences from your own writing into one using a
relative clause — it is one of the fastest ways to add sentence variety.`,
      status: "PUBLISHED" as const,
    },
  ];
  for (const lesson of grammarLessons) {
    await prisma.grammarLesson.upsert({ where: { slug: lesson.slug }, create: lesson, update: {} });
  }

  const vocabularyWords = [
    {
      word: "mitigate",
      meaning: "to make something less severe, harmful, or serious",
      example: "The city introduced new drainage systems to mitigate the risk of flooding.",
      synonyms: ["alleviate", "reduce", "ease"],
      antonyms: ["worsen", "aggravate"],
      partOfSpeech: "verb",
      pronunciation: "/ˈmɪtɪɡeɪt/",
      difficulty: "band-7",
      tags: ["academic", "task2"],
    },
    {
      word: "unprecedented",
      meaning: "never having happened or existed before",
      example: "The pandemic caused an unprecedented shift toward remote work.",
      synonyms: ["unparalleled", "unmatched", "novel"],
      antonyms: ["common", "usual"],
      partOfSpeech: "adjective",
      pronunciation: "/ʌnˈpresɪdentɪd/",
      difficulty: "band-7",
      tags: ["academic", "task2"],
    },
    {
      word: "predominantly",
      meaning: "mainly, or mostly",
      example: "The survey respondents were predominantly university students.",
      synonyms: ["mainly", "chiefly", "largely"],
      antonyms: ["marginally", "rarely"],
      partOfSpeech: "adverb",
      pronunciation: "/prɪˈdɒmɪnəntli/",
      difficulty: "band-6.5",
      tags: ["academic", "task1"],
    },
    {
      word: "sustainable",
      meaning: "able to continue over time without depleting resources or causing lasting harm",
      example: "Governments are investing in sustainable energy sources such as wind and solar.",
      synonyms: ["renewable", "viable", "enduring"],
      antonyms: ["unsustainable", "depletable"],
      partOfSpeech: "adjective",
      pronunciation: "/səˈsteɪnəbl/",
      difficulty: "band-6.5",
      tags: ["environment", "task2"],
    },
    {
      word: "consensus",
      meaning: "general agreement among a group of people",
      example: "There is a growing consensus among scientists about the causes of climate change.",
      synonyms: ["agreement", "accord", "unanimity"],
      antonyms: ["disagreement", "dissent"],
      partOfSpeech: "noun",
      pronunciation: "/kənˈsensəs/",
      difficulty: "band-7",
      tags: ["academic", "task2"],
    },
    {
      word: "compelling",
      meaning: "evoking interest or admiration in a powerfully irresistible way; convincing",
      example: "She presented a compelling argument in favor of remote learning.",
      synonyms: ["convincing", "persuasive", "cogent"],
      antonyms: ["unconvincing", "weak"],
      partOfSpeech: "adjective",
      pronunciation: "/kəmˈpelɪŋ/",
      difficulty: "band-7.5",
      tags: ["writing", "task2"],
    },
    {
      word: "fluctuate",
      meaning: "to rise and fall irregularly in number or amount",
      example: "Oil prices fluctuated significantly throughout the year.",
      synonyms: ["vary", "oscillate", "waver"],
      antonyms: ["stabilize", "remain constant"],
      partOfSpeech: "verb",
      pronunciation: "/ˈflʌktʃueɪt/",
      difficulty: "band-6.5",
      tags: ["academic", "task1"],
    },
    {
      word: "detrimental",
      meaning: "tending to cause harm",
      example: "Excessive screen time can be detrimental to children's sleep patterns.",
      synonyms: ["harmful", "damaging", "adverse"],
      antonyms: ["beneficial", "advantageous"],
      partOfSpeech: "adjective",
      pronunciation: "/ˌdetrɪˈmentl/",
      difficulty: "band-7",
      tags: ["academic", "task2"],
    },
    {
      word: "feasible",
      meaning: "possible to do easily or conveniently",
      example: "It is not economically feasible for every household to install solar panels.",
      synonyms: ["viable", "achievable", "practicable"],
      antonyms: ["impractical", "unworkable"],
      partOfSpeech: "adjective",
      pronunciation: "/ˈfiːzəbl/",
      difficulty: "band-6.5",
      tags: ["academic", "task2"],
    },
    {
      word: "exacerbate",
      meaning: "to make a problem or bad situation worse",
      example: "Poor urban planning has exacerbated traffic congestion in major cities.",
      synonyms: ["worsen", "aggravate", "intensify"],
      antonyms: ["improve", "alleviate"],
      partOfSpeech: "verb",
      pronunciation: "/ɪɡˈzæsərbeɪt/",
      difficulty: "band-8",
      tags: ["academic", "task2"],
    },
  ];
  for (const word of vocabularyWords) {
    await prisma.vocabularyWord.upsert({
      where: { word: word.word },
      create: { ...word, status: "PUBLISHED" },
      update: {},
    });
  }

  const reading2 = await prisma.test.upsert({
    where: { slug: "psychology-of-procrastination-reading-practice-2" },
    create: {
      title: "The Psychology of Procrastination — Reading Practice 2",
      slug: "psychology-of-procrastination-reading-practice-2",
      description: "An Academic-style passage on procrastination with 5 questions.",
      module: "ACADEMIC",
      difficulty: "band-6-7.5",
      durationMins: 15,
      status: "PUBLISHED",
      sections: {
        create: [
          {
            skill: "READING",
            order: 1,
            title: "Reading Passage 2",
            instructions: "Read the passage and answer questions 1–5.",
            passages: {
              create: [
                {
                  title: "The Psychology of Procrastination",
                  body: `${PROCRASTINATION_PASSAGE_A}\n\n${PROCRASTINATION_PASSAGE_B}\n\n${PROCRASTINATION_PASSAGE_C}`,
                  order: 1,
                },
              ],
            },
          },
        ],
      },
    },
    update: {},
  });

  const reading2Section = await prisma.testSection.findFirstOrThrow({
    where: { testId: reading2.id },
    include: { passages: true },
  });
  const reading2PassageId = reading2Section.passages[0].id;

  const reading2Questions = await prisma.question.findMany({ where: { testSectionId: reading2Section.id } });
  if (reading2Questions.length === 0) {
    const headingOptions = [
      { label: "A. The financial cost of delay", value: "a", order: 1 },
      { label: "B. Why deadlines alone don't solve the problem", value: "b", order: 2 },
      { label: "C. Procrastination as emotional avoidance", value: "c", order: 3 },
      { label: "D. The long-term stress cycle", value: "d", order: 4 },
    ];
    await prisma.question.create({
      data: {
        testSectionId: reading2Section.id,
        passageId: reading2PassageId,
        type: "MATCHING_HEADINGS",
        order: 1,
        prompt: "Choose the correct heading for the first paragraph.",
        correctAnswer: { value: "c" },
        explanation: "The first paragraph reframes procrastination as \"an emotional regulation problem.\"",
        options: { create: headingOptions },
      },
    });
    await prisma.question.create({
      data: {
        testSectionId: reading2Section.id,
        passageId: reading2PassageId,
        type: "MATCHING_HEADINGS",
        order: 2,
        prompt: "Choose the correct heading for the second paragraph.",
        correctAnswer: { value: "b" },
        explanation: "The second paragraph explains why \"simply scheduling more time rarely fixes chronic procrastination.\"",
        options: { create: headingOptions.map((o) => ({ ...o })) },
      },
    });
    await prisma.question.create({
      data: {
        testSectionId: reading2Section.id,
        passageId: reading2PassageId,
        type: "MULTIPLE_CHOICE",
        order: 3,
        prompt: "According to the passage, which approach is most effective at reducing procrastination?",
        correctAnswer: { value: "b" },
        explanation: "The passage says breaking a task into a smaller first step \"tend[s] to be more effective than willpower-based advice.\"",
        options: {
          create: [
            { label: "Blocking off more time in a calendar", value: "a", order: 1 },
            { label: "Lowering the stakes of the first attempt at a task", value: "b", order: 2 },
            { label: "Relying on willpower to push through discomfort", value: "c", order: 3 },
            { label: "Waiting until the deadline is closer", value: "d", order: 4 },
          ],
        },
      },
    });
    await prisma.question.create({
      data: {
        testSectionId: reading2Section.id,
        passageId: reading2PassageId,
        type: "TRUE_FALSE_NOT_GIVEN",
        order: 4,
        prompt: "Habitual procrastinators report higher stress at the start of a term than non-procrastinators.",
        correctAnswer: { value: "false" },
        explanation: "The passage says procrastinators reported LOWER stress early in the term, not higher.",
        options: {
          create: [
            { label: "True", value: "true", order: 1 },
            { label: "False", value: "false", order: 2 },
            { label: "Not Given", value: "not given", order: 3 },
          ],
        },
      },
    });
    await prisma.question.create({
      data: {
        testSectionId: reading2Section.id,
        passageId: reading2PassageId,
        type: "SENTENCE_COMPLETION",
        order: 5,
        prompt:
          "Complete the sentence using ONE WORD from the passage: Researchers describe the procrastination cycle as trading short-term comfort for long-term ______.",
        correctAnswer: { value: "cost", acceptable: ["cost"] },
        explanation: "The passage states this pattern is \"a pattern researchers describe as trading short-term comfort for long-term cost.\"",
      },
    });
  }

  const listening2 = await prisma.test.upsert({
    where: { slug: "university-accommodation-listening-practice-2" },
    create: {
      title: "Booking University Accommodation — Listening Practice 2",
      slug: "university-accommodation-listening-practice-2",
      description: "A Section 1-style phone call about booking student housing, with 5 questions.",
      difficulty: "band-5-6.5",
      durationMins: 10,
      status: "PUBLISHED",
      sections: {
        create: [
          {
            skill: "LISTENING",
            order: 1,
            title: "Section 1",
            instructions: "Listen to the phone call and answer questions 1–5.",
            audios: {
              create: [
                {
                  title: "Booking University Accommodation (demo — audio not yet uploaded)",
                  url: "/audio/university-accommodation-demo.mp3",
                  transcript: ACCOMMODATION_TRANSCRIPT,
                  order: 1,
                },
              ],
            },
          },
        ],
      },
    },
    update: {},
  });

  const listening2Section = await prisma.testSection.findFirstOrThrow({
    where: { testId: listening2.id },
    include: { audios: true },
  });
  const listening2AudioId = listening2Section.audios[0].id;

  const listening2Questions = await prisma.question.findMany({ where: { testSectionId: listening2Section.id } });
  if (listening2Questions.length === 0) {
    await prisma.question.create({
      data: {
        testSectionId: listening2Section.id,
        audioId: listening2AudioId,
        type: "MULTIPLE_CHOICE",
        order: 1,
        prompt: "Which accommodation option is closest to the main campus?",
        correctAnswer: { value: "a" },
        explanation: "Elm Court is described as \"the closest to the main campus, about a five-minute walk.\"",
        options: {
          create: [
            { label: "Elm Court", value: "a", order: 1 },
            { label: "Birchwood House", value: "b", order: 2 },
            { label: "Riverside Flats", value: "c", order: 3 },
            { label: "None of the above", value: "d", order: 4 },
          ],
        },
      },
    });
    await prisma.question.create({
      data: {
        testSectionId: listening2Section.id,
        audioId: listening2AudioId,
        type: "SHORT_ANSWER",
        order: 2,
        prompt: "How many students share a kitchen at Birchwood House?",
        correctAnswer: { value: "six", acceptable: ["six", "6"] },
        explanation: "\"a shared kitchen for every six students.\"",
      },
    });
    await prisma.question.create({
      data: {
        testSectionId: listening2Section.id,
        audioId: listening2AudioId,
        type: "NOTE_COMPLETION",
        order: 3,
        prompt: "Complete the note: Birchwood House deposit = £______",
        correctAnswer: { value: "250", acceptable: ["250", "two hundred fifty", "two hundred and fifty"] },
        explanation: "\"The deposit for Birchwood House is 250 pounds.\"",
      },
    });
    await prisma.question.create({
      data: {
        testSectionId: listening2Section.id,
        audioId: listening2AudioId,
        type: "SHORT_ANSWER",
        order: 4,
        prompt: "By what time must the deposit be paid after receiving an offer?",
        correctAnswer: { value: "two weeks", acceptable: ["two weeks", "2 weeks"] },
        explanation: "\"That needs to be paid within two weeks of receiving your offer.\"",
      },
    });
    await prisma.question.create({
      data: {
        testSectionId: listening2Section.id,
        audioId: listening2AudioId,
        type: "MULTIPLE_CHOICE",
        order: 5,
        prompt: "When will students receive their building access card?",
        correctAnswer: { value: "c" },
        explanation: "\"You'll get your access card during welcome week.\"",
        options: {
          create: [
            { label: "On the day they apply", value: "a", order: 1 },
            { label: "When they pay the deposit", value: "b", order: 2 },
            { label: "During welcome week", value: "c", order: 3 },
            { label: "It is posted to their home address", value: "d", order: 4 },
          ],
        },
      },
    });
  }

  const contentAuthor = await prisma.user.upsert({
    where: { email: "team@bandora.app" },
    create: {
      email: "team@bandora.app",
      name: "Bandora Team",
      role: "ADMIN",
      emailVerified: new Date(),
    },
    update: {},
  });

  const blogPosts = [
    {
      slug: "how-ielts-band-scores-are-calculated",
      title: "How IELTS Band Scores Are Calculated",
      excerpt:
        "Your overall IELTS band isn't a simple average rounded the usual way — here's exactly how Listening, Reading, Writing, and Speaking combine into one score.",
      category: "IELTS Tips",
      tags: ["band-score", "scoring"],
      content: `Your IELTS overall band score is the average of four component scores — Listening,
Reading, Writing, and Speaking — but the rounding rule surprises a lot of candidates.

Listening and Reading are scored from a raw number of correct answers out of 40,
converted to a band using a conversion table. Writing and Speaking are assessed
directly by an examiner against detailed band descriptors, so there's no raw score
to convert for those two.

Once you have all four component bands, IELTS averages them and rounds using a
specific rule: averages ending in .25 round up to the next half band, and averages
ending in .75 round up to the next whole band. Averages already ending in .0 or .5
stay as they are. For example, an average of 6.75 rounds up to 7.0 — not down to 6.5.

This rounding rule matters for planning. If you're at 6.5 in three skills and need
just a small lift in your weakest skill to cross a .25 or .75 threshold, that one
skill is often the highest-leverage place to focus your remaining study time.

Try our free IELTS Band Score Calculator to model different combinations and see
exactly what you'd need in each skill to hit your target.`,
      status: "PUBLISHED" as const,
    },
    {
      slug: "5-common-ielts-writing-task-2-mistakes",
      title: "5 Common IELTS Writing Task 2 Mistakes",
      excerpt:
        "Task 2 counts for twice the weight of Task 1 in your Writing band — these five mistakes are the most common reasons candidates lose marks.",
      category: "IELTS Writing",
      tags: ["writing", "task2"],
      content: `Task 2 is worth roughly twice the weight of Task 1 in your overall Writing band, so
mistakes here have an outsized impact on your score. Here are five of the most
common ones we see.

1. Not answering the exact question asked. Many candidates write a strong, well-
organized essay on a topic that's adjacent to the question rather than the specific
question asked. Read the prompt twice and underline exactly what you're being asked
to do — discuss both views, give an opinion, evaluate a problem and propose a
solution — before you start writing.

2. Memorized templates that don't fit. Generic opening and closing sentences can
sound unnatural when they don't connect to the specific prompt, and examiners are
trained to notice when content feels recycled rather than responsive.

3. Underdeveloped ideas. It's better to develop two or three ideas fully — with a
clear explanation and a specific example — than to list five ideas in a single
sentence each.

4. Repeating the same vocabulary. Reusing "important," "good," and "bad" throughout
your essay caps your Lexical Resource score. Building a small bank of precise
synonyms for common IELTS topics pays off across many essays.

5. Overly complex sentences that break down grammatically. Attempting a very long,
multi-clause sentence to sound sophisticated often introduces grammar errors. A mix
of well-controlled simple, compound, and complex sentences usually scores higher
than one long sentence that loses control.

Practice these one at a time — submit an essay, get AI feedback on which of these
you're doing, and target just one weakness on your next attempt.`,
      status: "PUBLISHED" as const,
    },
    {
      slug: "how-to-build-ielts-vocabulary-that-sticks",
      title: "How to Build IELTS Vocabulary That Sticks",
      excerpt:
        "Word lists you read once and forget by tomorrow don't move your Lexical Resource score. Here's what actually works.",
      category: "Vocabulary",
      tags: ["vocabulary", "study-tips"],
      content: `Most candidates try to build vocabulary by reading long word lists — and forget most
of them within a few days. Here's a more effective approach.

Learn words in context, not isolation. A word paired with an example sentence in a
realistic context is far easier to recall and use correctly than a word paired only
with a dictionary definition. When you learn "exacerbate," learn it inside "Poor
urban planning has exacerbated traffic congestion" — not just "to make worse."

Use spaced repetition. Reviewing a word right before you're about to forget it is
far more efficient than repeatedly re-reading a static list. Spaced repetition
systems schedule your reviews automatically based on how well you know each word,
so your study time goes to the words you actually need to practice.

Learn synonyms in clusters, not lists. Instead of memorizing "important" as a
standalone word, learn a small cluster around it: significant, crucial, vital,
fundamental — each with a slightly different shade of meaning and formality. This
builds the flexibility examiners are listening for in Lexical Resource.

Use new words in your own writing immediately. Passive recognition (understanding a
word when you read it) is a much lower bar than active production (using it
correctly in your own essay or speech). After learning a new word, try writing one
original sentence with it the same day.

Focus on collocations, not just single words. Native-sounding English relies
heavily on words that habitually appear together — "make a decision," not "do a
decision." Learning common collocations for your target topics (environment,
education, technology, work) raises your Lexical Resource score more than
isolated vocabulary ever will.`,
      status: "PUBLISHED" as const,
    },
  ];

  for (const post of blogPosts) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      create: { ...post, authorId: contentAuthor.id, publishedAt: new Date() },
      update: {},
    });
  }

  // Illustrative sample entries only — fictional institution names, so the
  // search/filter UI has something to demonstrate without risking incorrect
  // real-world admissions data. Replace with verified real entries via the
  // admin content workflow before using this for real applicants.
  const universities = [
    { name: "State University of Technology", country: "United Kingdom", program: "MSc Computer Science", overallRequirement: 6.5, listeningMinimum: 6, readingMinimum: 6, writingMinimum: 6, speakingMinimum: 6 },
    { name: "State University of Technology", country: "United Kingdom", program: "BA Business Administration", overallRequirement: 6, listeningMinimum: 5.5, readingMinimum: 5.5, writingMinimum: 5.5, speakingMinimum: 5.5 },
    { name: "Pacific Coast University", country: "United States", program: "MBA", overallRequirement: 7, listeningMinimum: 6.5, readingMinimum: 6.5, writingMinimum: 6.5, speakingMinimum: 6.5 },
    { name: "Northfield Institute of Technology", country: "Canada", program: "MEng Civil Engineering", overallRequirement: 6.5, listeningMinimum: 6, readingMinimum: 6, writingMinimum: 6, speakingMinimum: 6 },
    { name: "Southbank Metropolitan University", country: "Australia", program: "Bachelor of Nursing", overallRequirement: 7, listeningMinimum: 7, readingMinimum: 7, writingMinimum: 7, speakingMinimum: 7 },
    { name: "Riverdale College of Arts", country: "United Kingdom", program: "MA Media Studies", overallRequirement: 6.5, listeningMinimum: 6, readingMinimum: 6, writingMinimum: 6.5, speakingMinimum: 6 },
    { name: "Highland Polytechnic University", country: "Canada", program: "Diploma in Hospitality Management", overallRequirement: 6, listeningMinimum: 5.5, readingMinimum: 5.5, writingMinimum: 5.5, speakingMinimum: 5.5 },
    { name: "Eastgate University", country: "United States", program: "PhD Economics", overallRequirement: 7.5, listeningMinimum: 7, readingMinimum: 7, writingMinimum: 7, speakingMinimum: 7 },
  ];
  for (const u of universities) {
    const existing = await prisma.university.findFirst({ where: { name: u.name, program: u.program } });
    if (!existing) {
      await prisma.university.create({ data: { ...u, source: "Sample data for demonstration" } });
    }
  }

  console.log("Seed complete:", { readingTest: readingTest.slug, listeningTest: listeningTest.slug });
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
