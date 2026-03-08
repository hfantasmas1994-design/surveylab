/**
 * Survey ownership verification middleware.
 *
 * Ensures the authenticated user is the owner of the survey
 * identified by req.params.id. On success the survey record
 * is attached to req.survey so downstream handlers can use it
 * without an extra database query.
 */

const surveyOwner = async (req, res, next) => {
  try {
    const surveyId = req.params.id;

    if (!surveyId) {
      return res.status(400).json({ error: 'Survey ID is required.' });
    }

    const survey = await req.prisma.survey.findUnique({
      where: { id: surveyId }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found.' });
    }

    if (survey.userId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied. You do not own this survey.' });
    }

    // Attach survey to request for downstream use
    req.survey = survey;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { surveyOwner };
