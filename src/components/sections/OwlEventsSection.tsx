import React from 'react';
import { motion } from 'framer-motion';
import { IconExternalLink } from '@tabler/icons-react';

const ANDROID_URL = "https://play.google.com/store/apps/details?id=com.goteamup.app.afroheatfitness";
const IPHONE_URL = "https://apps.apple.com/app/id6788377457";

const AppDownloadSection: React.FC = () => {
  return (
    <section className="py-12 md:py-16 bg-background text-foreground">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <div className="inline-flex items-center justify-center mb-6">
            <span className="text-sm uppercase font-bold text-primary tracking-wide flex items-center">
              Book & Manage Classes
            </span>
          </div>
          
          <h3 className="text-2xl md:text-3xl font-bold text-foreground font-industry mb-6">
            Download the <span className="text-primary">AfroHeat app</span> 
          </h3>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <motion.a
              href={ANDROID_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-8 py-4 bg-primary text-primary-foreground rounded-xl font-bold font-poppins text-base md:text-lg shadow-lg hover:shadow-xl hover:bg-primary/90 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-primary/50 focus:ring-offset-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span>Download for Android</span>
              <IconExternalLink className="ml-2 h-5 w-5" />
            </motion.a>
            <motion.a
              href={IPHONE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-8 py-4 bg-primary text-primary-foreground rounded-xl font-bold font-poppins text-base md:text-lg shadow-lg hover:shadow-xl hover:bg-primary/90 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-primary/50 focus:ring-offset-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span>Download for iPhone</span>
              <IconExternalLink className="ml-2 h-5 w-5" />
            </motion.a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default AppDownloadSection;