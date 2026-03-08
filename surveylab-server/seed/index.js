const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

const prisma = new PrismaClient();

// ---------------------------------------------------------------------------
// Helper – generate a unique share token
// ---------------------------------------------------------------------------
const shareToken = () => crypto.randomBytes(16).toString('hex');

// ---------------------------------------------------------------------------
// Main seed function
// ---------------------------------------------------------------------------
async function main() {
  console.log('Seeding database...');

  // -----------------------------------------------------------------------
  // 0. Admin user
  // -----------------------------------------------------------------------
  const adminHash = await bcrypt.hash('Admin1234', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@surveylab.com' },
    update: {},
    create: {
      email: 'admin@surveylab.com',
      passwordHash: adminHash,
      fullName: 'Administrador General',
      institution: 'SurveyLab',
      role: 'admin'
    }
  });

  console.log(`  Admin created: ${admin.email} (${admin.id})`);

  // -----------------------------------------------------------------------
  // 1. Demo user
  // -----------------------------------------------------------------------
  const passwordHash = await bcrypt.hash('Demo1234', 12);

  const user = await prisma.user.upsert({
    where: { email: 'demo@surveylab.com' },
    update: {},
    create: {
      email: 'demo@surveylab.com',
      passwordHash,
      fullName: 'Usuario Demo',
      institution: 'Universidad Nacional del Altiplano',
      role: 'researcher'
    }
  });

  console.log(`  User created: ${user.email} (${user.id})`);

  // -----------------------------------------------------------------------
  // 2. Survey 1 – Satisfaccion Academica (Likert-based)
  // -----------------------------------------------------------------------
  const survey1 = await prisma.survey.create({
    data: {
      userId: user.id,
      title: 'Encuesta de Satisfaccion Academica',
      description:
        'Instrumento para medir la satisfaccion de estudiantes universitarios con su experiencia academica. ' +
        'El cuestionario utiliza una escala de Likert de 5 puntos.',
      status: 'draft',
      isAnonymous: true,
      requiresAuth: false,
      shareToken: shareToken(),
      settings: {
        likertScale: 5,
        likertLabels: [
          'Totalmente en desacuerdo',
          'En desacuerdo',
          'Neutral',
          'De acuerdo',
          'Totalmente de acuerdo'
        ]
      },
      sections: {
        create: [
          // -- Section 1: Ensenanza -------------------------------------------
          {
            title: 'Calidad de la Ensenanza',
            description:
              'Evalua tu nivel de acuerdo con las siguientes afirmaciones sobre la calidad de la ensenanza que recibes.',
            order: 1,
            questions: {
              create: [
                {
                  type: 'likert',
                  text: 'Los docentes explican los contenidos de forma clara y comprensible.',
                  required: true,
                  order: 1,
                  options: [
                    { value: 1, label: 'Totalmente en desacuerdo' },
                    { value: 2, label: 'En desacuerdo' },
                    { value: 3, label: 'Neutral' },
                    { value: 4, label: 'De acuerdo' },
                    { value: 5, label: 'Totalmente de acuerdo' }
                  ],
                  settings: { scalePoints: 5, isReversed: false }
                },
                {
                  type: 'likert',
                  text: 'Los docentes utilizan metodologias de ensenanza variadas y efectivas.',
                  required: true,
                  order: 2,
                  options: [
                    { value: 1, label: 'Totalmente en desacuerdo' },
                    { value: 2, label: 'En desacuerdo' },
                    { value: 3, label: 'Neutral' },
                    { value: 4, label: 'De acuerdo' },
                    { value: 5, label: 'Totalmente de acuerdo' }
                  ],
                  settings: { scalePoints: 5, isReversed: false }
                },
                {
                  type: 'likert',
                  text: 'Los materiales de estudio proporcionados son adecuados y actualizados.',
                  required: true,
                  order: 3,
                  options: [
                    { value: 1, label: 'Totalmente en desacuerdo' },
                    { value: 2, label: 'En desacuerdo' },
                    { value: 3, label: 'Neutral' },
                    { value: 4, label: 'De acuerdo' },
                    { value: 5, label: 'Totalmente de acuerdo' }
                  ],
                  settings: { scalePoints: 5, isReversed: false }
                },
                {
                  type: 'likert',
                  text: 'Los docentes muestran dominio de la materia que imparten.',
                  required: true,
                  order: 4,
                  options: [
                    { value: 1, label: 'Totalmente en desacuerdo' },
                    { value: 2, label: 'En desacuerdo' },
                    { value: 3, label: 'Neutral' },
                    { value: 4, label: 'De acuerdo' },
                    { value: 5, label: 'Totalmente de acuerdo' }
                  ],
                  settings: { scalePoints: 5, isReversed: false }
                },
                {
                  type: 'likert',
                  text: 'La retroalimentacion sobre evaluaciones y trabajos es oportuna y constructiva.',
                  required: true,
                  order: 5,
                  options: [
                    { value: 1, label: 'Totalmente en desacuerdo' },
                    { value: 2, label: 'En desacuerdo' },
                    { value: 3, label: 'Neutral' },
                    { value: 4, label: 'De acuerdo' },
                    { value: 5, label: 'Totalmente de acuerdo' }
                  ],
                  settings: { scalePoints: 5, isReversed: false }
                }
              ]
            }
          },
          // -- Section 2: Infraestructura y Recursos --------------------------
          {
            title: 'Infraestructura y Recursos',
            description:
              'Evalua tu nivel de acuerdo con las siguientes afirmaciones sobre la infraestructura y los recursos de tu institucion.',
            order: 2,
            questions: {
              create: [
                {
                  type: 'likert',
                  text: 'Las aulas cuentan con equipamiento tecnologico adecuado.',
                  required: true,
                  order: 1,
                  options: [
                    { value: 1, label: 'Totalmente en desacuerdo' },
                    { value: 2, label: 'En desacuerdo' },
                    { value: 3, label: 'Neutral' },
                    { value: 4, label: 'De acuerdo' },
                    { value: 5, label: 'Totalmente de acuerdo' }
                  ],
                  settings: { scalePoints: 5, isReversed: false }
                },
                {
                  type: 'likert',
                  text: 'La biblioteca ofrece recursos bibliograficos suficientes para mi formacion.',
                  required: true,
                  order: 2,
                  options: [
                    { value: 1, label: 'Totalmente en desacuerdo' },
                    { value: 2, label: 'En desacuerdo' },
                    { value: 3, label: 'Neutral' },
                    { value: 4, label: 'De acuerdo' },
                    { value: 5, label: 'Totalmente de acuerdo' }
                  ],
                  settings: { scalePoints: 5, isReversed: false }
                },
                {
                  type: 'likert',
                  text: 'Los laboratorios y talleres estan bien equipados para las practicas.',
                  required: true,
                  order: 3,
                  options: [
                    { value: 1, label: 'Totalmente en desacuerdo' },
                    { value: 2, label: 'En desacuerdo' },
                    { value: 3, label: 'Neutral' },
                    { value: 4, label: 'De acuerdo' },
                    { value: 5, label: 'Totalmente de acuerdo' }
                  ],
                  settings: { scalePoints: 5, isReversed: false }
                },
                {
                  type: 'likert',
                  text: 'El acceso a internet y plataformas virtuales es estable y suficiente.',
                  required: true,
                  order: 4,
                  options: [
                    { value: 1, label: 'Totalmente en desacuerdo' },
                    { value: 2, label: 'En desacuerdo' },
                    { value: 3, label: 'Neutral' },
                    { value: 4, label: 'De acuerdo' },
                    { value: 5, label: 'Totalmente de acuerdo' }
                  ],
                  settings: { scalePoints: 5, isReversed: false }
                },
                {
                  type: 'likert',
                  text: 'Los espacios de estudio y recreacion son comodos y seguros.',
                  required: true,
                  order: 5,
                  options: [
                    { value: 1, label: 'Totalmente en desacuerdo' },
                    { value: 2, label: 'En desacuerdo' },
                    { value: 3, label: 'Neutral' },
                    { value: 4, label: 'De acuerdo' },
                    { value: 5, label: 'Totalmente de acuerdo' }
                  ],
                  settings: { scalePoints: 5, isReversed: false }
                }
              ]
            }
          }
        ]
      }
    }
  });

  console.log(`  Survey 1 created: "${survey1.title}" (${survey1.id})`);

  // -----------------------------------------------------------------------
  // 3. Survey 2 – Clima Organizacional (mixed question types)
  // -----------------------------------------------------------------------
  const survey2 = await prisma.survey.create({
    data: {
      userId: user.id,
      title: 'Evaluacion del Clima Organizacional',
      description:
        'Encuesta para evaluar la percepcion del clima organizacional dentro de la institucion educativa. ' +
        'Incluye preguntas de tipo Likert, opcion multiple y texto abierto.',
      status: 'draft',
      isAnonymous: true,
      requiresAuth: false,
      shareToken: shareToken(),
      settings: {
        likertScale: 5,
        likertLabels: [
          'Muy insatisfecho',
          'Insatisfecho',
          'Neutral',
          'Satisfecho',
          'Muy satisfecho'
        ]
      },
      sections: {
        create: [
          // -- Section 1: Relaciones Interpersonales -------------------------
          {
            title: 'Relaciones Interpersonales',
            description:
              'Evalua las relaciones interpersonales en tu entorno laboral o academico.',
            order: 1,
            questions: {
              create: [
                {
                  type: 'likert',
                  text: 'Existe un ambiente de respeto y colaboracion entre colegas.',
                  required: true,
                  order: 1,
                  options: [
                    { value: 1, label: 'Muy insatisfecho' },
                    { value: 2, label: 'Insatisfecho' },
                    { value: 3, label: 'Neutral' },
                    { value: 4, label: 'Satisfecho' },
                    { value: 5, label: 'Muy satisfecho' }
                  ],
                  settings: { scalePoints: 5, isReversed: false }
                },
                {
                  type: 'likert',
                  text: 'La comunicacion entre la direccion y el personal es fluida y transparente.',
                  required: true,
                  order: 2,
                  options: [
                    { value: 1, label: 'Muy insatisfecho' },
                    { value: 2, label: 'Insatisfecho' },
                    { value: 3, label: 'Neutral' },
                    { value: 4, label: 'Satisfecho' },
                    { value: 5, label: 'Muy satisfecho' }
                  ],
                  settings: { scalePoints: 5, isReversed: false }
                },
                {
                  type: 'likert',
                  text: 'Los conflictos se resuelven de manera justa y oportuna.',
                  required: true,
                  order: 3,
                  options: [
                    { value: 1, label: 'Muy insatisfecho' },
                    { value: 2, label: 'Insatisfecho' },
                    { value: 3, label: 'Neutral' },
                    { value: 4, label: 'Satisfecho' },
                    { value: 5, label: 'Muy satisfecho' }
                  ],
                  settings: { scalePoints: 5, isReversed: false }
                },
                {
                  type: 'single_choice',
                  text: 'Cual es el principal factor que afecta el clima organizacional?',
                  required: true,
                  order: 4,
                  options: [
                    { value: 'comunicacion', label: 'Falta de comunicacion' },
                    { value: 'liderazgo', label: 'Liderazgo deficiente' },
                    { value: 'carga', label: 'Sobrecarga de trabajo' },
                    { value: 'reconocimiento', label: 'Falta de reconocimiento' },
                    { value: 'infraestructura', label: 'Infraestructura inadecuada' },
                    { value: 'otro', label: 'Otro' }
                  ],
                  settings: null
                },
                {
                  type: 'textarea',
                  text: 'Describe brevemente una sugerencia para mejorar el clima organizacional.',
                  required: false,
                  order: 5,
                  options: null,
                  settings: { maxLength: 500 }
                }
              ]
            }
          },
          // -- Section 2: Desarrollo Profesional -----------------------------
          {
            title: 'Desarrollo Profesional',
            description:
              'Evalua las oportunidades de desarrollo profesional que ofrece la institucion.',
            order: 2,
            questions: {
              create: [
                {
                  type: 'likert',
                  text: 'La institucion brinda oportunidades de capacitacion y formacion continua.',
                  required: true,
                  order: 1,
                  options: [
                    { value: 1, label: 'Muy insatisfecho' },
                    { value: 2, label: 'Insatisfecho' },
                    { value: 3, label: 'Neutral' },
                    { value: 4, label: 'Satisfecho' },
                    { value: 5, label: 'Muy satisfecho' }
                  ],
                  settings: { scalePoints: 5, isReversed: false }
                },
                {
                  type: 'likert',
                  text: 'Existen criterios claros y justos para la promocion y el ascenso.',
                  required: true,
                  order: 2,
                  options: [
                    { value: 1, label: 'Muy insatisfecho' },
                    { value: 2, label: 'Insatisfecho' },
                    { value: 3, label: 'Neutral' },
                    { value: 4, label: 'Satisfecho' },
                    { value: 5, label: 'Muy satisfecho' }
                  ],
                  settings: { scalePoints: 5, isReversed: false }
                },
                {
                  type: 'likert',
                  text: 'Mi trabajo es valorado y reconocido por mis superiores.',
                  required: true,
                  order: 3,
                  options: [
                    { value: 1, label: 'Muy insatisfecho' },
                    { value: 2, label: 'Insatisfecho' },
                    { value: 3, label: 'Neutral' },
                    { value: 4, label: 'Satisfecho' },
                    { value: 5, label: 'Muy satisfecho' }
                  ],
                  settings: { scalePoints: 5, isReversed: false }
                },
                {
                  type: 'likert',
                  text: 'Tengo autonomia suficiente para tomar decisiones en mi area de trabajo.',
                  required: true,
                  order: 4,
                  options: [
                    { value: 1, label: 'Muy insatisfecho' },
                    { value: 2, label: 'Insatisfecho' },
                    { value: 3, label: 'Neutral' },
                    { value: 4, label: 'Satisfecho' },
                    { value: 5, label: 'Muy satisfecho' }
                  ],
                  settings: { scalePoints: 5, isReversed: false }
                },
                {
                  type: 'multiple_choice',
                  text: 'Que tipo de capacitaciones te gustaria recibir? (selecciona todas las que apliquen)',
                  required: false,
                  order: 5,
                  options: [
                    { value: 'tecnologia', label: 'Tecnologias de la informacion' },
                    { value: 'investigacion', label: 'Metodologia de investigacion' },
                    { value: 'pedagogia', label: 'Pedagogia y didactica' },
                    { value: 'idiomas', label: 'Idiomas' },
                    { value: 'liderazgo', label: 'Liderazgo y gestion' },
                    { value: 'redaccion', label: 'Redaccion cientifica' }
                  ],
                  settings: null
                }
              ]
            }
          }
        ]
      }
    }
  });

  console.log(`  Survey 2 created: "${survey2.title}" (${survey2.id})`);

  console.log('Seed completed successfully.');
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------
main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
