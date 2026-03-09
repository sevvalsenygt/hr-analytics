import {
  Card,
  Typography,
  Box,
  Switch,
  FormControlLabel,
  Divider,
} from "@mui/material";
import { motion } from "framer-motion";

const Settings = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Typography variant="h4" sx={{ mb: 4 }}>
        Ayarlar
      </Typography>

      <Card sx={{ p: 3 }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <FormControlLabel control={<Switch />} label="Bildirimler" />
          <Divider />
          <FormControlLabel control={<Switch />} label="Karanlık Mod" />
          <Divider />
          <FormControlLabel control={<Switch />} label="E-posta Bildirimleri" />
        </Box>
      </Card>
    </motion.div>
  );
};

export default Settings;
