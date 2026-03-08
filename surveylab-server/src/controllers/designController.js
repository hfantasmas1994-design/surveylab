const getDesign = async (req, res, next) => {
  try {
    const survey = await req.prisma.survey.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        sections: {
          orderBy: { order: 'asc' },
          include: {
            questions: { orderBy: { order: 'asc' } }
          }
        }
      }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    res.json({ design: survey });
  } catch (error) {
    next(error);
  }
};

const updateDesign = async (req, res, next) => {
  try {
    const { sections } = req.body;
    const surveyId = req.params.id;

    const survey = await req.prisma.survey.findFirst({
      where: { id: surveyId, userId: req.user.id }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    // Use transaction to update entire design
    await req.prisma.$transaction(async (tx) => {
      // Delete existing sections (cascades to questions)
      await tx.section.deleteMany({
        where: { surveyId }
      });

      // Create new sections with questions
      for (const section of sections) {
        await tx.section.create({
          data: {
            surveyId,
            title: section.title,
            description: section.description || null,
            order: section.order,
            questions: {
              create: (section.questions || []).map(q => ({
                type: q.type,
                text: q.text,
                description: q.description || null,
                required: q.required ?? true,
                order: q.order,
                options: q.options || null,
                settings: q.settings || null
              }))
            }
          }
        });
      }
    });

    // Fetch updated design
    const updated = await req.prisma.survey.findUnique({
      where: { id: surveyId },
      include: {
        sections: {
          orderBy: { order: 'asc' },
          include: {
            questions: { orderBy: { order: 'asc' } }
          }
        }
      }
    });

    res.json({ design: updated });
  } catch (error) {
    next(error);
  }
};

const addSection = async (req, res, next) => {
  try {
    const surveyId = req.params.id;
    const { title, description } = req.body;

    const survey = await req.prisma.survey.findFirst({
      where: { id: surveyId, userId: req.user.id },
      include: { sections: true }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    const maxOrder = survey.sections.length > 0
      ? Math.max(...survey.sections.map(s => s.order))
      : -1;

    const section = await req.prisma.section.create({
      data: {
        surveyId,
        title: title || 'New Section',
        description,
        order: maxOrder + 1
      }
    });

    res.status(201).json({ section });
  } catch (error) {
    next(error);
  }
};

const updateSection = async (req, res, next) => {
  try {
    const { sectionId } = req.params;
    const { title, description, order } = req.body;

    const section = await req.prisma.section.findFirst({
      where: { id: sectionId },
      include: { survey: true }
    });

    if (!section || section.survey.userId !== req.user.id) {
      return res.status(404).json({ error: 'Section not found' });
    }

    const updated = await req.prisma.section.update({
      where: { id: sectionId },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(order !== undefined && { order })
      }
    });

    res.json({ section: updated });
  } catch (error) {
    next(error);
  }
};

const deleteSection = async (req, res, next) => {
  try {
    const { sectionId } = req.params;

    const section = await req.prisma.section.findFirst({
      where: { id: sectionId },
      include: { survey: true }
    });

    if (!section || section.survey.userId !== req.user.id) {
      return res.status(404).json({ error: 'Section not found' });
    }

    await req.prisma.section.delete({
      where: { id: sectionId }
    });

    res.json({ message: 'Section deleted' });
  } catch (error) {
    next(error);
  }
};

const addQuestion = async (req, res, next) => {
  try {
    const { sectionId } = req.params;
    const { type, text, description, required, options, settings } = req.body;

    const section = await req.prisma.section.findFirst({
      where: { id: sectionId },
      include: {
        survey: true,
        questions: true
      }
    });

    if (!section || section.survey.userId !== req.user.id) {
      return res.status(404).json({ error: 'Section not found' });
    }

    const maxOrder = section.questions.length > 0
      ? Math.max(...section.questions.map(q => q.order))
      : -1;

    const question = await req.prisma.question.create({
      data: {
        sectionId,
        type: type || 'text',
        text: text || 'New Question',
        description,
        required: required ?? true,
        order: maxOrder + 1,
        options,
        settings
      }
    });

    res.status(201).json({ question });
  } catch (error) {
    next(error);
  }
};

const updateQuestion = async (req, res, next) => {
  try {
    const { questionId } = req.params;
    const { type, text, description, required, order, options, settings } = req.body;

    const question = await req.prisma.question.findFirst({
      where: { id: questionId },
      include: {
        section: {
          include: { survey: true }
        }
      }
    });

    if (!question || question.section.survey.userId !== req.user.id) {
      return res.status(404).json({ error: 'Question not found' });
    }

    const updated = await req.prisma.question.update({
      where: { id: questionId },
      data: {
        ...(type && { type }),
        ...(text && { text }),
        ...(description !== undefined && { description }),
        ...(required !== undefined && { required }),
        ...(order !== undefined && { order }),
        ...(options !== undefined && { options }),
        ...(settings !== undefined && { settings })
      }
    });

    res.json({ question: updated });
  } catch (error) {
    next(error);
  }
};

const deleteQuestion = async (req, res, next) => {
  try {
    const { questionId } = req.params;

    const question = await req.prisma.question.findFirst({
      where: { id: questionId },
      include: {
        section: {
          include: { survey: true }
        }
      }
    });

    if (!question || question.section.survey.userId !== req.user.id) {
      return res.status(404).json({ error: 'Question not found' });
    }

    await req.prisma.question.delete({
      where: { id: questionId }
    });

    res.json({ message: 'Question deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDesign,
  updateDesign,
  addSection,
  updateSection,
  deleteSection,
  addQuestion,
  updateQuestion,
  deleteQuestion
};
