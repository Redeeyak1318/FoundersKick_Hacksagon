
export const getCurrentUser = () => {
  if (window.__AUTH_PROFILE) return window.__AUTH_PROFILE;
  try {
    return JSON.parse(localStorage.getItem('userProfile') || 'null');
  } catch {
    return null;
  }
};


const intersection = (a = [], b = []) =>
  a.filter((item) => b.some((bItem) => bItem.toLowerCase() === item.toLowerCase()));


export const calculateMatchScore = (entityA, entityB) => {
  if (!entityA || !entityB) return 0;

  const hashtagMatch = intersection(entityA.hashtags, entityB.hashtags).length;
  const skillMatch = intersection(entityA.skills, entityB.skills).length;

  const score = (hashtagMatch * 15) + (skillMatch * 10);
  return Math.min(score, 100);
};


export const calculateStartupMatchScore = (user, startup) => {
  if (!user || !startup) return 0;


  const startupText = [
    startup.market || '',
    startup.description || '',
    startup.tagline || '',
    startup.problem || '',
  ].join(' ').toLowerCase();

  const userSkills = (user.skills || []);
  const userHashtags = (user.hashtags || []);


  let skillHits = 0;
  userSkills.forEach((skill) => {
    if (startupText.includes(skill.toLowerCase())) skillHits++;
  });

  let hashtagHits = 0;
  userHashtags.forEach((tag) => {
    if (startupText.includes(tag.toLowerCase())) hashtagHits++;
  });


  const directSkillMatch = intersection(userSkills, startup.skills).length;
  const directHashtagMatch = intersection(userHashtags, startup.hashtags).length;

  const score =
    ((hashtagHits + directHashtagMatch) * 15) +
    ((skillHits + directSkillMatch) * 10);

  return Math.min(score, 100);
};


export const getMatchLabel = (score) => {
  if (score >= 80) return 'Excellent Match';
  if (score >= 60) return 'Strong Match';
  if (score >= 40) return 'Good Match';
  if (score >= 20) return 'Partial Match';
  if (score > 0) return 'Low Match';
  return null;
};
