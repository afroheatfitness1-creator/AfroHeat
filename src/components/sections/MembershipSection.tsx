import { useState } from 'react';
import { CardSpotlight } from '../ui/card-spotlight';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import BootcampModal from '@/forms/BootcampModal';
import {
  IconCheck,
  IconStar,
  IconCrown,
  IconHeart,
  IconUsers,
  IconCalendar,
  IconBarbell,
  IconAward
} from '@tabler/icons-react';

const MembershipSection: React.FC = () => {
  const { } = useApp(); 
  const [programType, setProgramType] = useState<'gym' | 'muscle'>('gym');
  const [isBootcampModalOpen, setIsBootcampModalOpen] = useState(false);

  const membershipPlans = [
    {
      id: 'basic',
      name: '1 Month',
      icon: <IconHeart className="h-6 w-6" />,
      gymPrice: 12000,
      musclePrice: 18000,
      description: 'Perfect for getting started with AfroHeat',
      popular: false,
      color: 'from-primary to-primary/80',
      gymFeatures: [
        'Strength & Conditioning (Mon-Fri)',
        'Sauna access included',
        'Women-only environment'
      ],
      muscleFeatures: [
        'Everything in GYM Only Access',
        'Specialized Build Muscle program',
        'Personalized workout plans',
        'Progress tracking & nutrition guidance'
      ],
      notIncluded: [
        'Pause options'
      ]
    },
    {
      id: 'premium',
      name: '3 Months',
      icon: <IconStar className="h-6 w-6" />,
      gymPrice: 32400,
      musclePrice: 45900,
      description: 'Most popular choice for committed members',
      popular: true,
      color: 'from-primary to-secondary',
      gymFeatures: [
        'Everything in 1 Month GYM',
        'Max 2 weeks pause option',
        'Better value per month',
        'Consistent routine building'
      ],
      muscleFeatures: [
        'Everything in 1 Month Muscle',
        'Max 2 weeks pause option',
        'Better value per month',
        'Consistent routine building'
      ],
      notIncluded: []
    },
    {
      id: 'elite',
      name: '6 Months',
      icon: <IconCrown className="h-6 w-6" />,
      gymPrice: 61200,
      musclePrice: 70200,
      description: 'Best value with great savings',
      popular: false,
      color: 'from-secondary to-accent',
      gymFeatures: [
        'Everything in 3 Months GYM',
        'Max 1 month pause option',
        'Best value pricing',
        'Long-term transformation'
      ],
      muscleFeatures: [
        'Everything in 3 Months Muscle',
        'Max 1 month pause option',
        'Best value pricing',
        'Long-term transformation'
      ],
      notIncluded: []
    },
    {
      id: 'yearly',
      name: '1 Year',
      icon: <IconCrown className="h-6 w-6" />,
      gymPrice: 100800,
      musclePrice: 113000,
      description: 'Maximum savings for the whole year',
      popular: false,
      color: 'from-primary to-primary/80',
      gymFeatures: [
        'Everything in 6 Months GYM',
        'Max 3 months pause option',
        'Maximum savings',
        'Year-long transformation journey'
      ],
      muscleFeatures: [
        'Everything in 6 Months Muscle',
        'Max 3 months pause option',
        'Maximum savings',
        'Year-long transformation journey'
      ],
      notIncluded: []
    }
  ];

  const handleSelectPlan = () => {
    setIsBootcampModalOpen(true);
  };

  const currentFeatures = (plan: typeof membershipPlans[0]) =>
    programType === 'gym' ? plan.gymFeatures : plan.muscleFeatures;

  return (
    <section id="membership" className="pt-20 pb-8 text-foreground">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-primary font-industry">
            Choose Your{" "}
            <span className="text-primary">
              Package
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8 font-poppins">
            GYM Only Access gives you full access to our strength & conditioning classes and gym facilities. Build Muscle Burn Fat is our specialized program designed to help you build lean muscle and burn fat effectively.
          </p>

          {/* Program Type Toggle */}
          <div className="inline-flex items-center bg-muted rounded-full p-1 mb-8">
            <button
              onClick={() => setProgramType('gym')}
              className={`px-6 py-2 rounded-full font-medium transition-all ${
                programType === 'gym'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              GYM Only Access
            </button>
            <button
              onClick={() => setProgramType('muscle')}
              className={`px-6 py-2 rounded-full font-medium transition-all ${
                programType === 'muscle'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Build Muscle Burn Fat
            </button>
          </div>
        </motion.div>

        {/* Membership Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-16">
          {membershipPlans.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              viewport={{ once: true }}
              className="relative"
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                  <div className="bg-primary text-primary-foreground px-4 py-2 rounded-full text-sm font-medium">
                    Most Popular
                  </div>
                </div>
              )}

              <CardSpotlight 
                className={`h-full ${plan.popular ? 'border-pink-500' : ''}`}
                color={plan.popular ? "#ea328eff" : "#da40f6ff"}
              >
                <div className="relative z-20 h-full flex flex-col">
                  {/* Plan Header */}
                  <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-primary rounded-xl text-primary-foreground mb-4">
                      {plan.icon}
                    </div>
                    <h3 className="text-2xl font-bold text-foreground mb-2 font-industry">{plan.name}</h3>
                    <p className="text-muted-foreground text-sm font-poppins">{plan.description}</p>
                  </div>

                  {/* Pricing */}
                  <div className="text-center mb-8">
                    <div className="flex items-baseline justify-center">
                      <span className="text-4xl font-bold text-foreground font-poppins">
                        {programType === 'gym'
                          ? `${plan.gymPrice.toLocaleString()} ETB`
                          : `${plan.musclePrice.toLocaleString()} ETB`
                        }
                      </span>
                    </div>
                    <div className="mt-2 text-sm text-muted-foreground font-poppins">
                      {programType === 'gym' ? 'GYM Only Access' : 'Build Muscle Burn Fat'}
                    </div>
                  </div>

                  {/* Features */}
                  <div className="flex-grow mb-8">
                    <ul className="space-y-3">
                      {currentFeatures(plan).map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-start">
                          <IconCheck className="h-5 w-5 text-green-400 mr-3 mt-0.5 flex-shrink-0" />
                          <span className="text-foreground text-sm font-poppins">{feature}</span>
                        </li>
                      ))}
                      {plan.notIncluded.map((feature, featureIndex) => (
                        <li key={`not-${featureIndex}`} className="flex items-start opacity-50">
                          <div className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0 flex items-center justify-center">
                            <div className="w-3 h-0.5 bg-muted-foreground"></div>
                          </div>
                          <span className="text-muted-foreground text-sm font-poppins">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* CTA Button */}
                  <motion.button
                    onClick={() => handleSelectPlan()}
                    className={`w-full py-4 rounded-xl font-semibold transition-all relative overflow-hidden group ${
                      plan.popular
                        ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                        : 'bg-primary/20 text-foreground hover:bg-primary/30'
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <span className="relative z-10">
                      Choose Plan
                    </span>
                    <motion.div
                      className="absolute inset-0 bg-white/20"
                      initial={{ x: '-100%' }}
                      whileHover={{ x: '100%' }}
                      transition={{ duration: 0.6 }}
                    />
                  </motion.button>
                </div>
              </CardSpotlight>
            </motion.div>
          ))}
        </div>

        {/* Additional Benefits */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h3 className="text-3xl font-bold mb-6 text-foreground font-industry">
            All Packages Include
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-6">
            {[
              { icon: <IconUsers className="h-10 w-10 text-primary mx-auto" />, label: 'Women-Only Environment' },
              { icon: <IconCalendar className="h-10 w-10 text-primary mx-auto" />, label: 'Flexible Scheduling' },
              { icon: <IconBarbell className="h-10 w-10 text-primary mx-auto" />, label: 'Modern Equipment' },
              { icon: <IconAward className="h-10 w-10 text-primary mx-auto" />, label: 'Certified Trainers' }
            ].map((benefit, index) => (
              <div key={index} className="text-center py-4">
                <div className="mb-4">
                  {benefit.icon}
                </div>
                <p className="text-muted-foreground text-base font-poppins">{benefit.label}</p>
              </div>
            ))}
          </div>

        </motion.div>

      </div>
      
      {/* Bootcamp Modal for membership form */}
      <BootcampModal
        isOpen={isBootcampModalOpen}
        onClose={() => setIsBootcampModalOpen(false)}
      />
    </section>
  );
};


export default MembershipSection;
