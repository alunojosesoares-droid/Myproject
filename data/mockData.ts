import type { Advisor, Review } from '../types';

const reviewsForAdvisor1: Review[] = [
  {
    id: 'rev1',
    author: 'Ana Silva',
    authorPhotoUrl: undefined,
    date: '2023-10-26',
    comment: 'Excelente orientador, muito atencioso e com profundo conhecimento na área. Os encontros são sempre produtivos.',
    ratings: {
      humanRelations: 5,
      conflictManagement: 5,
      commitment: 5,
      ethics: 5,
      domainKnowledge: 5,
      guidanceCapacity: 5,
      labManagement: 4,
    },
    overallRating: 4.85,
    authorRole: 'Doutorando em IA',
    authorInstitution: 'Universidade de São Paulo (USP)',
    isAnonymous: false,
    authorVerified: true,
    status: 'visible',
  },
  {
    id: 'rev2',
    author: 'Carlos Souza',
    authorPhotoUrl: undefined,
    date: '2023-09-15',
    comment: 'O professor é um especialista renomado, mas às vezes é difícil conseguir um horário para reunião. Mesmo assim, a orientação é de alta qualidade.',
    ratings: {
      humanRelations: 3,
      conflictManagement: 4,
      commitment: 4,
      ethics: 5,
      domainKnowledge: 5,
      guidanceCapacity: 4,
      labManagement: 4,
    },
    overallRating: 4.14,
    authorRole: 'Mestrando em Ciência da Computação',
    authorInstitution: 'Universidade de São Paulo (USP)',
    isAnonymous: false,
    authorVerified: true,
    status: 'visible',
  },
];

const reviewsForAdvisor2: Review[] = [
  {
    id: 'rev3',
    author: 'Anônimo',
    date: '2024-01-20',
    comment: 'A professora tem uma ótima didática e sabe guiar o projeto. O laboratório é bem equipado.',
    ratings: {
      humanRelations: 4,
      conflictManagement: 4,
      commitment: 5,
      ethics: 5,
      domainKnowledge: 5,
      guidanceCapacity: 5,
      labManagement: 5,
    },
    overallRating: 4.71,
    authorRole: 'Iniciação Científica',
    authorInstitution: 'Universidade Federal do Rio de Janeiro (UFRJ)',
    isAnonymous: true,
    authorVerified: true,
    status: 'visible',
  },
];

const reviewsForAdvisor3: Review[] = [
    {
      id: 'rev4',
      author: 'Juliana Pereira',
      date: '2024-03-10',
      comment: 'Didática incrível e sempre disponível para tirar dúvidas. Uma das melhores experiências que já tive.',
      ratings: {
        humanRelations: 5, conflictManagement: 5, commitment: 5, ethics: 5, 
        domainKnowledge: 5, guidanceCapacity: 5, labManagement: 5,
      },
      overallRating: 5.0,
      authorRole: 'Doutoranda em Química',
      authorInstitution: 'Universidade Federal de São Carlos (UFSCar)',
      isAnonymous: false,
      authorVerified: true,
      status: 'visible',
    },
    {
        id: 'rev5',
        author: 'Anônimo',
        date: '2023-11-22',
        comment: 'Muito conhecimento técnico, mas a comunicação poderia ser melhor. As vezes demora para dar feedback.',
        ratings: {
            humanRelations: 3, conflictManagement: 4, commitment: 4, ethics: 5,
            domainKnowledge: 5, guidanceCapacity: 3, labManagement: 4,
        },
        overallRating: 4.0,
        authorRole: 'Mestrando em Química de Materiais',
        authorInstitution: 'Universidade Federal de São Carlos (UFSCar)',
        isAnonymous: true,
        authorVerified: true,
        status: 'visible',
    }
];

// This mockAdvisors array will now act as our in-memory "database"
export const mockAdvisors: Advisor[] = [
  {
    id: '1',
    orcid: '0000-0002-1825-0097',
    name: 'Carlos A. da Silva',
    institution: 'Universidade de São Paulo (USP)',
    area: 'Inteligência Artificial',
    reviews: reviewsForAdvisor1,
    views: 125,
  },
  {
    id: '2',
    orcid: '0000-0001-5109-3700',
    name: 'Beatriz Costa',
    institution: 'Universidade Federal do Rio de Janeiro (UFRJ)',
    area: 'Bioquímica, Endófitos',
    reviews: reviewsForAdvisor2,
    views: 88,
  },
  {
    id: '3',
    orcid: '0000-0002-9079-593X',
    name: 'Douglas F. Santos',
    institution: 'Universidade Federal de São Carlos (UFSCar)',
    area: 'Química de Materiais, Microbiologia',
    reviews: reviewsForAdvisor3,
    views: 210,
  },
  {
    id: '4',
    orcid: '0000-0003-1234-5678',
    name: 'Eliana Ribeiro',
    institution: 'Universidade de São Paulo (USP)',
    area: 'Engenharia e Ciência de Materiais',
    reviews: [],
    views: 42,
  },
];