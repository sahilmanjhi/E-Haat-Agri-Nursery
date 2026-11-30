-- ============================================================
-- Database Export: ITMU E-Haat
-- Exported on: 2026-11-30 01:30:13 (Asia/Kolkata)
-- DBMS: MySQL / MariaDB Compatible Dump
-- Target File: E_Haat_All_Tables.sql
-- Complete table structures, relationships, primary keys,
-- foreign keys, indexes, and existing data records.
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = 'NO_AUTO_VALUE_ON_ZERO';
SET time_zone = '+05:30';

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;

--
-- Table structure for table `django_content_type`
--
DROP TABLE IF EXISTS `django_content_type`;
CREATE TABLE `django_content_type` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `app_label` varchar(100) NOT NULL,
  `model` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `django_content_type_app_label_model_76bd3d3b_uniq` (`app_label`,`model`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `django_content_type` (17 records)
--
LOCK TABLES `django_content_type` WRITE;
/*!40000 ALTER TABLE `django_content_type` DISABLE KEYS */;
INSERT INTO `django_content_type` (`id`, `app_label`, `model`) VALUES
(1, 'admin', 'logentry'),
(2, 'auth', 'group'),
(3, 'auth', 'permission'),
(4, 'auth', 'user'),
(5, 'contenttypes', 'contenttype'),
(6, 'sessions', 'session'),
(7, 'authentication', 'category'),
(8, 'authentication', 'role'),
(9, 'authentication', 'userprofile'),
(10, 'authentication', 'product'),
(11, 'authentication', 'phoneotp'),
(12, 'authentication', 'passwordresetcode'),
(13, 'authentication', 'order'),
(14, 'authentication', 'orderitem'),
(15, 'authentication', 'cart'),
(16, 'authentication', 'cartitem'),
(17, 'authentication', 'stock');
/*!40000 ALTER TABLE `django_content_type` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `auth_permission`
--
DROP TABLE IF EXISTS `auth_permission`;
CREATE TABLE `auth_permission` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `content_type_id` int(11) NOT NULL,
  `codename` varchar(100) NOT NULL,
  `name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `auth_permission_content_type_id_codename_01ab375a_uniq` (`content_type_id`,`codename`),
  KEY `auth_permission_content_type_id_2f476e4b` (`content_type_id`),
  CONSTRAINT `auth_permission_content_type_id_fk` FOREIGN KEY (`content_type_id`) REFERENCES `django_content_type` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `auth_permission` (68 records)
--
LOCK TABLES `auth_permission` WRITE;
/*!40000 ALTER TABLE `auth_permission` DISABLE KEYS */;
INSERT INTO `auth_permission` (`id`, `content_type_id`, `codename`, `name`) VALUES
(1, 1, 'add_logentry', 'Can add log entry'),
(2, 1, 'change_logentry', 'Can change log entry'),
(3, 1, 'delete_logentry', 'Can delete log entry'),
(4, 1, 'view_logentry', 'Can view log entry'),
(5, 3, 'add_permission', 'Can add permission'),
(6, 3, 'change_permission', 'Can change permission'),
(7, 3, 'delete_permission', 'Can delete permission'),
(8, 3, 'view_permission', 'Can view permission'),
(9, 2, 'add_group', 'Can add group'),
(10, 2, 'change_group', 'Can change group'),
(11, 2, 'delete_group', 'Can delete group'),
(12, 2, 'view_group', 'Can view group'),
(13, 4, 'add_user', 'Can add user'),
(14, 4, 'change_user', 'Can change user'),
(15, 4, 'delete_user', 'Can delete user'),
(16, 4, 'view_user', 'Can view user'),
(17, 5, 'add_contenttype', 'Can add content type'),
(18, 5, 'change_contenttype', 'Can change content type'),
(19, 5, 'delete_contenttype', 'Can delete content type'),
(20, 5, 'view_contenttype', 'Can view content type'),
(21, 6, 'add_session', 'Can add session'),
(22, 6, 'change_session', 'Can change session'),
(23, 6, 'delete_session', 'Can delete session'),
(24, 6, 'view_session', 'Can view session'),
(25, 7, 'add_category', 'Can add Category'),
(26, 7, 'change_category', 'Can change Category'),
(27, 7, 'delete_category', 'Can delete Category'),
(28, 7, 'view_category', 'Can view Category'),
(29, 8, 'add_role', 'Can add Role'),
(30, 8, 'change_role', 'Can change Role'),
(31, 8, 'delete_role', 'Can delete Role'),
(32, 8, 'view_role', 'Can view Role'),
(33, 9, 'add_userprofile', 'Can add User Profile'),
(34, 9, 'change_userprofile', 'Can change User Profile'),
(35, 9, 'delete_userprofile', 'Can delete User Profile'),
(36, 9, 'view_userprofile', 'Can view User Profile'),
(37, 10, 'add_product', 'Can add Product'),
(38, 10, 'change_product', 'Can change Product'),
(39, 10, 'delete_product', 'Can delete Product'),
(40, 10, 'view_product', 'Can view Product'),
(41, 11, 'add_phoneotp', 'Can add Phone OTP'),
(42, 11, 'change_phoneotp', 'Can change Phone OTP'),
(43, 11, 'delete_phoneotp', 'Can delete Phone OTP'),
(44, 11, 'view_phoneotp', 'Can view Phone OTP'),
(45, 12, 'add_passwordresetcode', 'Can add Password Reset Code'),
(46, 12, 'change_passwordresetcode', 'Can change Password Reset Code'),
(47, 12, 'delete_passwordresetcode', 'Can delete Password Reset Code'),
(48, 12, 'view_passwordresetcode', 'Can view Password Reset Code'),
(49, 13, 'add_order', 'Can add Order'),
(50, 13, 'change_order', 'Can change Order'),
(51, 13, 'delete_order', 'Can delete Order'),
(52, 13, 'view_order', 'Can view Order'),
(53, 14, 'add_orderitem', 'Can add Order Item'),
(54, 14, 'change_orderitem', 'Can change Order Item'),
(55, 14, 'delete_orderitem', 'Can delete Order Item'),
(56, 14, 'view_orderitem', 'Can view Order Item'),
(57, 15, 'add_cart', 'Can add Cart'),
(58, 15, 'change_cart', 'Can change Cart'),
(59, 15, 'delete_cart', 'Can delete Cart'),
(60, 15, 'view_cart', 'Can view Cart'),
(61, 16, 'add_cartitem', 'Can add Cart Item'),
(62, 16, 'change_cartitem', 'Can change Cart Item'),
(63, 16, 'delete_cartitem', 'Can delete Cart Item'),
(64, 16, 'view_cartitem', 'Can view Cart Item'),
(65, 17, 'add_stock', 'Can add Stock'),
(66, 17, 'change_stock', 'Can change Stock'),
(67, 17, 'delete_stock', 'Can delete Stock'),
(68, 17, 'view_stock', 'Can view Stock');
/*!40000 ALTER TABLE `auth_permission` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `auth_group`
--
DROP TABLE IF EXISTS `auth_group`;
CREATE TABLE `auth_group` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table `auth_group` has 0 records

--
-- Table structure for table `auth_group_permissions`
--
DROP TABLE IF EXISTS `auth_group_permissions`;
CREATE TABLE `auth_group_permissions` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `group_id` int(11) NOT NULL,
  `permission_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `auth_group_permissions_group_id_permission_id_0cd325b0_uniq` (`group_id`,`permission_id`),
  KEY `auth_group_permissions_group_id_b120cbf9` (`group_id`),
  KEY `auth_group_permissions_permission_id_84c5c92e` (`permission_id`),
  CONSTRAINT `auth_group_permissions_group_id_fk` FOREIGN KEY (`group_id`) REFERENCES `auth_group` (`id`) ON DELETE CASCADE,
  CONSTRAINT `auth_group_permissions_permission_id_fk` FOREIGN KEY (`permission_id`) REFERENCES `auth_permission` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table `auth_group_permissions` has 0 records

--
-- Table structure for table `auth_user`
--
DROP TABLE IF EXISTS `auth_user`;
CREATE TABLE `auth_user` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `password` varchar(128) NOT NULL,
  `last_login` datetime(6) DEFAULT NULL,
  `is_superuser` tinyint(1) NOT NULL DEFAULT 0,
  `username` varchar(150) NOT NULL,
  `first_name` varchar(150) NOT NULL DEFAULT '',
  `last_name` varchar(150) NOT NULL DEFAULT '',
  `email` varchar(254) NOT NULL DEFAULT '',
  `is_staff` tinyint(1) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `date_joined` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `auth_user` (3 records)
--
LOCK TABLES `auth_user` WRITE;
/*!40000 ALTER TABLE `auth_user` DISABLE KEYS */;
INSERT INTO `auth_user` (`id`, `password`, `last_login`, `is_superuser`, `username`, `last_name`, `email`, `is_staff`, `is_active`, `date_joined`, `first_name`) VALUES
(10, 'pbkdf2_sha256$1500000$O2PTH8fCuwM4yVDWiq3c4E$8NYJoCJMSPOz6cox2dZ8IuRrriXBaabndwKIY1h/L/A=', '2026-11-28 09:50:26.773133', 1, 'admin', '', 'admin@itmu', 1, 1, '2026-10-30 15:56:13.646073', 'Admin'),
(14, 'pbkdf2_sha256$1500000$saDPtiAEWSz0ljDk47Dwwa$l2a7CItPKXb26VhWewSNS1GVaREPa087q3y4DsgJj0A=', NULL, 1, 'admin_test', '', '', 1, 1, '2026-11-27 07:16:07.738884', ''),
(22, 'pbkdf2_sha256$1500000$p89fRCBLqsjKQsO920Zn4V$8B8NHXysQlHpJMzxOK643cMnnuODUkUTpuIGbb0x2Fw=', '2026-11-28 15:41:19.311987', 0, 'testitmu', '', 'testitmu@gmail.com', 0, 1, '2026-11-28 09:45:44.340560', 'test2');
/*!40000 ALTER TABLE `auth_user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `auth_user_groups`
--
DROP TABLE IF EXISTS `auth_user_groups`;
CREATE TABLE `auth_user_groups` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `group_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `auth_user_groups_user_id_group_id_94350c0c_uniq` (`user_id`,`group_id`),
  KEY `auth_user_groups_user_id_6a12ed8b` (`user_id`),
  KEY `auth_user_groups_group_id_97559544` (`group_id`),
  CONSTRAINT `auth_user_groups_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`) ON DELETE CASCADE,
  CONSTRAINT `auth_user_groups_group_id_fk` FOREIGN KEY (`group_id`) REFERENCES `auth_group` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table `auth_user_groups` has 0 records

--
-- Table structure for table `auth_user_user_permissions`
--
DROP TABLE IF EXISTS `auth_user_user_permissions`;
CREATE TABLE `auth_user_user_permissions` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `permission_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `auth_user_user_permissions_user_id_permission_id_14a6b632_uniq` (`user_id`,`permission_id`),
  KEY `auth_user_user_permissions_user_id_a95ead1b` (`user_id`),
  KEY `auth_user_user_permissions_permission_id_1fbb5f2c` (`permission_id`),
  CONSTRAINT `auth_user_user_permissions_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`) ON DELETE CASCADE,
  CONSTRAINT `auth_user_user_permissions_permission_id_fk` FOREIGN KEY (`permission_id`) REFERENCES `auth_permission` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table `auth_user_user_permissions` has 0 records

--
-- Table structure for table `authentication_role`
--
DROP TABLE IF EXISTS `authentication_role`;
CREATE TABLE `authentication_role` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `created_by_id` int(11) DEFAULT NULL,
  `updated_by_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  KEY `authentication_role_created_by_id_9be63d03` (`created_by_id`),
  KEY `authentication_role_updated_by_id_84858a73` (`updated_by_id`),
  CONSTRAINT `authentication_role_created_by_id_fk` FOREIGN KEY (`created_by_id`) REFERENCES `auth_user` (`id`) ON DELETE SET NULL,
  CONSTRAINT `authentication_role_updated_by_id_fk` FOREIGN KEY (`updated_by_id`) REFERENCES `auth_user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `authentication_role` (2 records)
--
LOCK TABLES `authentication_role` WRITE;
/*!40000 ALTER TABLE `authentication_role` DISABLE KEYS */;
INSERT INTO `authentication_role` (`id`, `name`, `description`, `created_at`, `updated_at`, `created_by_id`, `updated_by_id`) VALUES
(1, 'Admin', 'Manages products, categories, inventory, customers, and the admin dashboard.', '2026-10-28 10:16:47.764234', '2026-10-28 10:16:47.764255', NULL, NULL),
(2, 'Customer', 'Browses products, manages their account, and places orders.', '2026-10-28 10:16:47.765316', '2026-10-28 10:16:47.765336', NULL, NULL);
/*!40000 ALTER TABLE `authentication_role` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `authentication_userprofile`
--
DROP TABLE IF EXISTS `authentication_userprofile`;
CREATE TABLE `authentication_userprofile` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `role_id` bigint(20) DEFAULT NULL,
  `phone_number` varchar(20) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `pincode` varchar(20) DEFAULT NULL,
  `state` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  KEY `authentication_userprofile_phone_number_26f5f828` (`phone_number`),
  KEY `authentication_userprofile_role_id_3b938038` (`role_id`),
  CONSTRAINT `authentication_userprofile_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`) ON DELETE CASCADE,
  CONSTRAINT `authentication_userprofile_role_id_fk` FOREIGN KEY (`role_id`) REFERENCES `authentication_role` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `authentication_userprofile` (3 records)
--
LOCK TABLES `authentication_userprofile` WRITE;
/*!40000 ALTER TABLE `authentication_userprofile` DISABLE KEYS */;
INSERT INTO `authentication_userprofile` (`id`, `role_id`, `user_id`, `phone_number`, `address`, `city`, `pincode`, `state`) VALUES
(10, 1, 10, '2589637410', NULL, NULL, NULL, NULL),
(14, NULL, 14, NULL, NULL, NULL, NULL, NULL),
(22, 2, 22, '9876543210', 'Jiwaji university', 'Nagpur', '440001', 'Maharashtra');
/*!40000 ALTER TABLE `authentication_userprofile` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `authentication_category`
--
DROP TABLE IF EXISTS `authentication_category`;
CREATE TABLE `authentication_category` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `created_by_id` int(11) DEFAULT NULL,
  `edited_by_id` int(11) DEFAULT NULL,
  `updated_by_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  KEY `authentication_category_created_by_id_ea386ebd` (`created_by_id`),
  KEY `authentication_category_edited_by_id_0872a5be` (`edited_by_id`),
  KEY `authentication_category_updated_by_id_6e6e59f8` (`updated_by_id`),
  CONSTRAINT `authentication_category_created_by_id_fk` FOREIGN KEY (`created_by_id`) REFERENCES `auth_user` (`id`) ON DELETE SET NULL,
  CONSTRAINT `authentication_category_edited_by_id_fk` FOREIGN KEY (`edited_by_id`) REFERENCES `auth_user` (`id`) ON DELETE SET NULL,
  CONSTRAINT `authentication_category_updated_by_id_fk` FOREIGN KEY (`updated_by_id`) REFERENCES `auth_user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `authentication_category` (4 records)
--
LOCK TABLES `authentication_category` WRITE;
/*!40000 ALTER TABLE `authentication_category` DISABLE KEYS */;
INSERT INTO `authentication_category` (`id`, `name`, `description`, `created_at`, `updated_at`, `created_by_id`, `edited_by_id`, `updated_by_id`) VALUES
(1, 'Indoor Plants', 'Lush green plants that thrive indoors with minimal sunlight.', '2026-10-28 10:39:16.687016', '2026-10-28 10:39:16.687042', NULL, NULL, NULL),
(10, 'Vegetables Crops', 'Nutrient-rich vegetable crops, kitchen garden varieties, and organic produce plants.', '2026-10-31 07:15:36.766984', '2026-10-31 07:15:36.766996', NULL, NULL, NULL),
(13, 'Flowering Plants', 'Vibrant ornamental flowering plants to brighten living spaces.', '2026-11-04 11:27:26.254861', '2026-11-04 11:27:26.254890', NULL, NULL, NULL),
(19, 'Fruits Plants', 'Fresh fruit bearing plants', '2026-11-07 15:48:03.162699', '2026-11-07 15:48:03.162722', NULL, NULL, NULL);
/*!40000 ALTER TABLE `authentication_category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `authentication_product`
--
DROP TABLE IF EXISTS `authentication_product`;
CREATE TABLE `authentication_product` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `botanical_name` varchar(255) DEFAULT NULL,
  `tag` varchar(50) DEFAULT NULL,
  `price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `original_price` decimal(10,2) DEFAULT NULL,
  `discount` int(11) NOT NULL DEFAULT 0,
  `rating` double NOT NULL DEFAULT 0,
  `reviews_count` int(11) NOT NULL DEFAULT 0,
  `light` varchar(100) DEFAULT NULL,
  `water` varchar(100) DEFAULT NULL,
  `pet_friendly` tinyint(1) NOT NULL DEFAULT 0,
  `air_purifying` tinyint(1) NOT NULL DEFAULT 0,
  `maintenance` varchar(100) DEFAULT NULL,
  `room` varchar(100) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `image_hover` varchar(255) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `category_id` bigint(20) DEFAULT NULL,
  `reorder_level` int(11) NOT NULL DEFAULT 5,
  `care_tips` text DEFAULT NULL,
  `how_to_grow` text DEFAULT NULL,
  `with_pot_price` decimal(10,2) DEFAULT NULL,
  `without_pot_price` decimal(10,2) DEFAULT NULL,
  `pot_option_enabled` tinyint(1) NOT NULL DEFAULT 0,
  `price_with_pot` decimal(10,2) DEFAULT NULL,
  `price_without_pot` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `authentication_product_category_id_8f7a72af` (`category_id`),
  CONSTRAINT `authentication_product_category_id_fk` FOREIGN KEY (`category_id`) REFERENCES `authentication_category` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `authentication_product` (24 records)
--
LOCK TABLES `authentication_product` WRITE;
/*!40000 ALTER TABLE `authentication_product` DISABLE KEYS */;
INSERT INTO `authentication_product` (`id`, `name`, `botanical_name`, `tag`, `price`, `original_price`, `discount`, `rating`, `reviews_count`, `light`, `water`, `pet_friendly`, `air_purifying`, `maintenance`, `room`, `description`, `image`, `created_at`, `updated_at`, `category_id`, `reorder_level`, `care_tips`, `how_to_grow`, `with_pot_price`, `without_pot_price`, `pot_option_enabled`, `price_with_pot`, `price_without_pot`, `image_hover`) VALUES
(23, 'Areca Palm', '', 'New Arrival', 200, 399, 50, 5.0, 0, 'Bright Indirect Sunlight', 'Once a week', 0, 1, 'Easy / Low Maintenance', 'Garden', '1. A popular ornamental, evergreen palm grown indoors and outdoors.\n2. Also known as Golden Cane Palm or Butterfly Palm.\n3. Has slender, cane-like stems with feathery, arching green leaves.\n4. Grows in clumps and gives a lush, tropical appearance.\n5. Suitable for homes, offices, gardens, and landscaping.', 'products/1_Areca_palm_88b459.png', '2026-11-27 06:44:58.374977', '2026-11-27 07:25:40.750805', 1, 5, '', '', 200, 150, 1, 200, 150, 'products/1_Areca_palm_c94a27.png'),
(27, 'Rubber', '', 'New Arrival', 250, 499, 50, 5.0, 0, 'Bright Indirect Sunlight', 'Once a week', 0, 1, 'Easy / Low Maintenance', 'Garden', '1. Popular evergreen indoor ornamental plant.\n2. Has large, thick, glossy, dark-green leaves.\n3. Grows upright and can reach 1.5–3 m indoors with proper care.\n4. Excellent for homes, offices, and shaded balconies.\n5. Also known as Rubber Fig / Rubber Tree.\n6. Also known as Rubber Fig / Rubber Tree.', 'products/2_Rubber_f4c1b7.png', '2026-11-27 08:44:18.851102', '2026-11-27 08:44:18.851176', 1, 5, '', '', 250, 200, 1, 250, 200, 'products/2_Rubber_f4c1b7.png'),
(28, 'Spider', '', 'New Arrival', 100, 249, 60, 5.0, 0, 'Bright Indirect Sunlight', 'Once a week', 0, 1, 'Easy / Low Maintenance', 'Living Room', 'Popular, easy-to-grow indoor ornamental plant.\nAttractive long, arching green or variegated leaves.\nProduces small white flowers and baby plants called spiderettes.\nExcellent for hanging baskets, pots, offices, and indoor spaces.\nFast-growing and beginner-friendly.', 'products/4_spider_5b1dde.jpg', '2026-11-27 09:35:39.677061', '2026-11-27 09:37:13.250779', 1, 5, '', '', 100, 70, 1, 100, 70, 'products/4_spider_5b1dde.jpg'),
(29, 'Money Plant', '', 'Trending', 150, 299, 50, 5.0, 0, 'Bright Indirect Sunlight', 'Once a week', 0, 1, 'Easy / Low Maintenance', 'Living Room', 'A popular evergreen ornamental climber with attractive heart-shaped leaves.\nGrows well indoors and outdoors and can be trained as a hanging or climbing plant.\nKnown for its easy maintenance and attractive foliage.', 'products/3_money_plant_59afee.jpg', '2026-11-27 09:41:41.634727', '2026-11-27 09:41:41.634746', 1, 5, '', '', 150, 100, 1, 150, 100, 'products/3_money_plant_59afee.jpg'),
(30, 'Monestera', '', 'New Arrival', 200, 499, 60, 5.0, 0, 'Bright Indirect Sunlight', 'Once a week', 0, 1, 'Easy / Low Maintenance', 'Bedroom', 'Attractive tropical foliage plant with large, glossy, split leaves.\nCommonly grown as an indoor and ornamental plant.\nFast-growing and can develop aerial roots and climbing stems.\nBest known for its decorative, fenestrated leaves.', 'products/5_monstera_bc4911.jpg', '2026-11-27 09:43:56.628759', '2026-11-27 09:43:56.628775', 1, 5, '', '', 200, 150, 1, 200, 150, 'products/5_monstera_bc4911.jpg'),
(31, 'Snake Plant', '', 'New Arrival', 200, 499, 60, 5.0, 0, 'Bright Indirect Sunlight', 'Once a week', 1, 1, 'Easy / Low Maintenance', 'Balcony', 'Common Names: Snake Plant, Mother-in-Law’s Tongue\nType: Evergreen, succulent indoor plant\nWater only when the soil has dried out.\nAvoid overwatering, the most common cause of root rot.\nDo not allow water to stand in the saucer.\nKeep in bright filtered light for better growth and leaf colour.', 'products/6_snake_plant_612727.jpg', '2026-11-27 09:47:00.721559', '2026-11-27 09:47:13.577225', 1, 5, '', '', 200, 150, 1, 200, 150, 'products/6_snake_plant_612727.jpg'),
(32, 'Fan Palm', '', 'New Arrival', 250, 499, 50, 5.0, 0, 'Bright Indirect Sunlight', 'Once a week', 0, 1, 'Easy / Low Maintenance', 'Dining Room', 'Botanical Name: Licuala grandis \nFeatures: Attractive, large, round, fan-shaped green leaves. \nGrowth: Slow to moderate growing; excellent as an ornamental plant.', 'products/7_fan_palm_7230f2.jpg', '2026-11-27 09:49:38.608021', '2026-11-27 09:49:38.608069', 1, 5, '', '', 250, 200, 1, 250, 200, 'products/7_fan_palm_7230f2.jpg'),
(33, 'Syngonium', '', 'Trending', 150, 499, 70, 5.0, 0, 'Bright Indirect Sunlight', 'Once a week', 0, 1, 'Easy / Low Maintenance', 'Bedroom', 'Attractive tropical foliage plant with arrow-shaped leaves.\nAvailable in green, white, cream, pink and variegated varieties.\nExcellent for indoor decoration, offices, balconies and hanging baskets.\nYoung plants remain compact; mature plants develop a trailing or climbing habit', 'products/8_synogium_2c7480.jpg', '2026-11-27 09:51:09.998351', '2026-11-27 09:51:09.998365', 1, 5, '', '', 150, 100, 1, 150, 100, 'products/8_synogium_2c7480.jpg'),
(34, 'Tradescantia', '', 'Trending', 100, 399, 75, 5.0, 0, 'Bright Indirect Sunlight', 'Once a week', 1, 1, 'Easy / Low Maintenance', 'Dining Room', 'Common name: Inch Plant / Wandering Dude\nType: Fast-growing trailing ornamental plant.\nFoliage: Attractive green, silver and purple-striped leaves.\nUse: Ideal for hanging baskets, pots, balconies and indoor decoration.\nEasy to grow and propagate from stem cuttings.', 'products/9_tradescantia_1550f2.jpg', '2026-11-27 09:54:35.618412', '2026-11-27 09:57:14.266434', 1, 5, '', '', 100, 50, 1, 100, 50, 'products/9_tradescantia_1550f2.jpg'),
(35, 'Schefflera', '', 'New Arrival', 200, 499, 60, 5.0, 0, 'Bright Indirect Sunlight', 'Once a week', 0, 1, 'Easy / Low Maintenance', 'Living Room', 'Attractive evergreen foliage plant with glossy, umbrella-shaped leaflets.\nPopular for indoor decoration, offices and shaded gardens.\nCompact, bushy and relatively easy to maintain.\nGreen and attractive variegated varieties are available.', 'products/10_Schefflera_plant_9730b3.jpg', '2026-11-27 09:56:32.414198', '2026-11-27 09:56:32.414213', 1, 5, '', '', 200, 150, 1, 200, 150, 'products/10_Schefflera_plant_9730b3.jpg'),
(36, 'Coleus', '', 'Trending', 150, 299, 50, 5.0, 30, 'Bright Indirect Sunlight', 'Once a week', 0, 1, 'Easy / Low Maintenance', 'Balcony', 'Common name: Coleus / Painted Nettle\nType: Ornamental foliage plant\nSpecial feature: Attractive leaves in red, pink, purple, green, yellow and cream shades.\nSuitable for pots, borders, balconies and shaded gardens.', 'products/11_coleus_fdd088.jpg', '2026-11-27 09:59:02.576503', '2026-11-28 10:54:20.690936', 1, 5, '', '', 150, 100, 1, 150, 100, 'products/11_coleus_fdd088.jpg'),
(37, 'Rose', '', 'Top Rated', 100, 329, 70, 5.0, 0, 'Bright Indirect Sunlight', 'Once a week', 1, 1, 'Easy / Low Maintenance', 'Garden', 'Rose is a popular flowering plant known for its beautiful, fragrant and colourful flowers.\nAvailable in many colours such as red, pink, white, yellow and orange.\nGrows well in pots, gardens, borders and landscapes.\nFlowers mainly from cool to mild weather, with good care.', 'products/12_Rose_d45381.jpg', '2026-11-27 10:02:33.300116', '2026-11-27 10:02:33.300132', 13, 5, '', '', 100, 50, 1, 100, 50, 'products/12_Rose_d45381.jpg'),
(38, 'Calendula', '', 'New Arrival', 20, 50, 60, 5.0, 0, 'Bright Indirect Sunlight', 'Once a week', 1, 1, 'Easy / Low Maintenance', 'Garden', 'Plant Type: Annual flowering herb\nFlower Colours: Yellow, golden, and orange\nFlowering Season: Winter to spring in India\nSunlight: Full sun to partial shade\nUses: Garden decoration, borders, pots, and cut flowers.', 'products/13_calendula_b34ee8.jpg', '2026-11-27 10:08:31.488701', '2026-11-27 10:08:31.488714', 13, 5, '', '', NULL, NULL, 0, NULL, NULL, 'products/13_calendula_b34ee8.jpg'),
(39, 'Hibiscus', '', 'New Arrival', 150, 299, 50, 5.0, 0, 'Direct Sunlight', 'Keep soil moist', 1, 1, 'Easy / Low Maintenance', 'Garden', 'Popular ornamental flowering shrub.\nProduces large, colourful and attractive flowers.\nFlowers are available in red, pink, yellow, orange and white.\nSuitable for pots, gardens, borders and landscaping.\nFlowers almost throughout the year in warm climates.', 'products/14_hibiscus_8f1f7a.jpg', '2026-11-27 10:10:20.594443', '2026-11-27 10:10:20.594484', 13, 5, '', '', 150, 100, 1, 150, 100, 'products/14_hibiscus_8f1f7a.jpg'),
(40, 'Merigold', '', 'New Arrival', 20, 50, 60, 5.0, 0, 'Bright Indirect Sunlight', 'Once a week', 0, 1, 'Easy / Low Maintenance', 'Balcony', 'Flower Colours: Yellow, orange and golden\nPlant Type: Annual flowering plant\nFlowering Season: Mainly winter; can flower in other seasons under suitable conditions.\nUses: Garden decoration, garlands, festivals and landscaping.', 'products/15_marigold_564617.jpg', '2026-11-27 10:11:47.455356', '2026-11-27 10:11:47.455410', 13, 5, '', '', NULL, NULL, 0, NULL, NULL, 'products/15_marigold_564617.jpg'),
(41, 'Mango', 'Mangifera indica L.', 'Bestseller', 150, 299, 50, 5.0, 10, 'Bright Indirect Sunlight', 'Once a week', 0, 1, 'Easy / Low Maintenance', 'Garden', '1. Choose a healthy grafted plant from a reliable nursery.\n2. Select a sunny location with good air circulation.\n3. Prepare a pit of about 1 × 1 × 1 m and fill with soil + well-rotted FYM/compost.\n4. Plant during the rainy season for better establishment.\n5. Maintain proper spacing (8–10 m) depending on variety and planting system.\n6. Provide regular irrigation during establishment.\n7. Apply organic manure and balanced fertilizers according to plant age.\n8. Mulch around the plant to conserve moisture and suppress weeds.', 'products/16_f53437.jpg', '2026-11-27 10:14:28.565055', '2026-11-27 10:16:22.447512', 19, 5, '', '', NULL, NULL, 0, NULL, NULL, 'products/16_f53437.jpg'),
(42, 'Banana', 'Musa spp.', 'Bestseller', 100, 199, 50, 5.0, 0, 'Bright Indirect Sunlight', 'Once a week', 0, 1, 'Easy / Low Maintenance', 'Garden', 'Banana is a fast-growing, tropical and herbaceous plant.\n It has a pseudostem formed by tightly packed leaf sheaths.\n Leaves are large, broad and green.\n It produces a large inflorescence, followed by bunches of edible fruits.\n Banana prefers warm, humid and frost-free conditions.', 'products/17_779551.jpg', '2026-11-27 10:16:03.396575', '2026-11-27 10:16:03.396599', 19, 5, '', '', NULL, NULL, 0, NULL, NULL, 'products/17_779551.jpg'),
(43, 'Dragon', '', 'New Arrival', 150, 299, 50, 5.0, 5, 'Bright Indirect Sunlight', 'Once a week', 0, 1, 'Easy / Low Maintenance', 'Garden', 'Tropical climbing cactus with attractive, colorful fruits.\nFruit has bright pink/red skin with white or red flesh and tiny black seeds.\nRich in antioxidants, vitamin C, and dietary fibre.\nSuitable for warm, dry to semi-humid climates.\nPlants require strong support such as concrete posts or trellis.', 'products/18_cb8466.jpg', '2026-11-27 10:17:22.969172', '2026-11-27 12:07:52.492372', 19, 5, '', '', NULL, NULL, 0, NULL, NULL, 'products/18_cb8466.jpg'),
(44, 'Tomato', 'Solanum lycopersicum', 'Trending', 20, 50, 60, 5.0, 20, 'Direct Sunlight', 'Once a week', 0, 1, 'Easy / Low Maintenance', 'Garden', 'Watering: Water regularly at the base; avoid waterlogging.\nSunlight: Provide 6–8 hours of direct sunlight.\nFertilizer: Apply compost and balanced fertilizer according to soil requirements.\nMulching: Use dry leaves or straw to conserve soil moisture.\nPruning: Remove diseased leaves and manage side shoots where appropriate for the variety.\nPest Control: Monitor for fruit borers, whiteflies, and aphids; use integrated pest management.', 'products/19_918492.jpg', '2026-11-27 10:20:02.795099', '2026-11-27 10:20:02.795115', 10, 5, '', '', NULL, NULL, 0, NULL, NULL, 'products/19_918492.jpg'),
(45, 'Capsicum', 'Capsicum annuum', 'New Arrival', 20, 80, 75, 5.0, 0, 'Direct Sunlight', 'Once a week', 0, 1, 'Easy / Low Maintenance', 'Garden', 'Capsicum is a nutritious vegetable known for its crisp texture, vibrant colours, and mild, sweet flavour. It is rich in vitamins A, C, and antioxidants. Capsicum can be used in salads, curries, sandwiches, pizzas, and various other dishes. It is easy to grow in pots or gardens with proper sunlight, regular watering, and well-drained soil.', 'products/20_9acd00.jpg', '2026-11-27 10:23:05.751915', '2026-11-27 10:23:05.751965', 10, 5, '', '', NULL, NULL, 0, NULL, NULL, 'products/20_9acd00.jpg'),
(46, 'Cabbage', '', 'New Arrival', 20, 50, 60, 5.0, 25, 'Direct Sunlight', 'Once a week', 0, 1, 'Easy / Low Maintenance', 'Garden', 'Cabbage is a leafy green vegetable known for its round shape, tightly packed leaves, and crunchy texture. It is rich in vitamins C and K, fibre, and antioxidants. It is widely used in salads, curries, soups, and various other dishes. Cabbage grows well in cool weather with proper sunlight, regular watering, and nutrient-rich, well-drained soil.', 'products/21_d5c901.jpg', '2026-11-27 10:25:14.775001', '2026-11-27 10:25:14.775021', 10, 5, '', '', NULL, NULL, 0, NULL, NULL, 'products/21_d5c901.jpg'),
(47, 'Broccoli', 'Brassica oleracea var. italica', 'Bestseller', 20, 50, 60, 5.0, 15, 'Direct Sunlight', 'Once a week', 0, 1, 'Easy / Low Maintenance', 'Garden', 'Broccoli is a nutritious green vegetable known for its tree-like shape and tightly packed flower buds. It is rich in vitamins C and K, fibre, calcium, and antioxidants. It supports a healthy diet and is commonly used in salads, soups, stir-fries, and various other dishes. Broccoli grows best in cool weather with sufficient sunlight, regular watering, and nutrient-rich, well-drained soil.', 'products/22_072f7e.jpg', '2026-11-27 10:26:47.873624', '2026-11-27 10:26:47.873656', 10, 5, '', '', NULL, NULL, 0, NULL, NULL, 'products/22_072f7e.jpg'),
(48, 'Knol khol', 'Brassica oleracea var. gongylodes', 'New Arrival', 20, 50, 60, 5.0, 0, 'Direct Sunlight', 'Once a week', 0, 1, 'Easy / Low Maintenance', 'Garden', 'Knol Khol is a nutritious vegetable belonging to the cabbage family. It is known for its round, swollen stem and tender green or purple skin. It is rich in vitamins C and B6, fibre, and antioxidants. It is commonly used in salads, curries, soups, and stir-fried dishes. Knol Khol grows best in cool weather with sufficient sunlight, regular watering, and nutrient-rich, well-drained soil.', 'products/23_6a79a4.jpg', '2026-11-27 10:28:25.615166', '2026-11-27 10:30:25.673224', 10, 5, '', '', NULL, NULL, 0, NULL, NULL, 'products/23_6a79a4.jpg'),
(49, 'Cauliflower', 'Brassica oleracea var. botrytis', 'Bestseller', 20, 50, 60, 5.0, 14, 'Direct Sunlight', 'Once a week', 0, 1, 'Easy / Low Maintenance', 'Garden', 'Cauliflower is a nutritious vegetable known for its white, compact flower head surrounded by green leaves. It is rich in vitamins C and K, fibre, and antioxidants. It is widely used in curries, soups, salads, and various other dishes. Cauliflower grows best in cool weather with sufficient sunlight, regular watering, and nutrient-rich, well-drained soil.', 'products/24_d5a4bd.jpg', '2026-11-27 10:30:06.179645', '2026-11-28 16:00:06.163565', 10, 5, '', '', NULL, NULL, 0, NULL, NULL, 'products/24_d5a4bd.jpg');
/*!40000 ALTER TABLE `authentication_product` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `authentication_stock`
--
DROP TABLE IF EXISTS `authentication_stock`;
CREATE TABLE `authentication_stock` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `product_id` bigint(20) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 0,
  `reserved_quantity` int(11) NOT NULL DEFAULT 0,
  `reorder_level` int(11) NOT NULL DEFAULT 5,
  `updated_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `authentication_stock_product_id_a58559c3` (`product_id`),
  CONSTRAINT `authentication_stock_product_id_fk` FOREIGN KEY (`product_id`) REFERENCES `authentication_product` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `authentication_stock` (24 records)
--
LOCK TABLES `authentication_stock` WRITE;
/*!40000 ALTER TABLE `authentication_stock` DISABLE KEYS */;
INSERT INTO `authentication_stock` (`id`, `quantity`, `reserved_quantity`, `reorder_level`, `updated_at`, `product_id`) VALUES
(26, 25, 0, 5, '2026-11-27 07:25:40.767165', 23),
(30, 25, 0, 5, '2026-11-27 08:44:18.863401', 27),
(31, 25, 0, 5, '2026-11-27 09:37:13.266296', 28),
(32, 25, 0, 5, '2026-11-27 09:41:41.640990', 29),
(33, 25, 0, 5, '2026-11-27 09:43:56.636708', 30),
(34, 25, 0, 5, '2026-11-27 09:47:13.594667', 31),
(35, 25, 0, 5, '2026-11-27 09:49:38.618862', 32),
(36, 25, 0, 5, '2026-11-27 09:51:10.005044', 33),
(37, 24, 0, 5, '2026-11-27 09:57:14.276970', 34),
(38, 25, 0, 5, '2026-11-27 09:56:32.427300', 35),
(39, 25, 0, 5, '2026-11-28 10:54:20.708374', 36),
(40, 25, 0, 5, '2026-11-27 10:02:33.309961', 37),
(41, 26, 0, 5, '2026-11-28 17:21:02.731377', 38),
(42, 42, 0, 5, '2026-11-28 17:21:34.697414', 39),
(43, 42, 0, 5, '2026-11-28 17:21:34.477206', 40),
(44, 33, 0, 5, '2026-11-28 17:21:30.823826', 41),
(45, 26, 0, 5, '2026-11-28 17:21:01.326638', 42),
(46, 24, 0, 5, '2026-11-27 12:07:52.516951', 43),
(47, 25, 0, 5, '2026-11-27 10:20:02.803557', 44),
(48, 25, 0, 5, '2026-11-27 10:23:05.760432', 45),
(49, 23, 0, 5, '2026-11-28 17:18:28.171680', 46),
(50, 24, 0, 5, '2026-11-27 10:26:47.881922', 47),
(51, 25, 0, 5, '2026-11-27 10:30:25.687766', 48),
(52, 2, 0, 5, '2026-11-28 17:25:31.581894', 49);
/*!40000 ALTER TABLE `authentication_stock` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `authentication_cart`
--
DROP TABLE IF EXISTS `authentication_cart`;
CREATE TABLE `authentication_cart` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `authentication_cart_user_id_cb5380e0` (`user_id`),
  CONSTRAINT `authentication_cart_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `authentication_cart` (8 records)
--
LOCK TABLES `authentication_cart` WRITE;
/*!40000 ALTER TABLE `authentication_cart` DISABLE KEYS */;
INSERT INTO `authentication_cart` (`id`, `user_id`) VALUES
(3, 10),
(5, NULL),
(8, NULL),
(12, NULL),
(14, NULL),
(30, NULL),
(32, 22),
(33, NULL);
/*!40000 ALTER TABLE `authentication_cart` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `authentication_cartitem`
--
DROP TABLE IF EXISTS `authentication_cartitem`;
CREATE TABLE `authentication_cartitem` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `cart_id` bigint(20) NOT NULL,
  `product_id` bigint(20) NOT NULL,
  `quantity` int(10) unsigned NOT NULL DEFAULT 1,
  `has_pot` tinyint(1) NOT NULL DEFAULT 0,
  `pot_option` varchar(150) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `authentication_cartitem_cart_id_efb289a5` (`cart_id`),
  KEY `authentication_cartitem_product_id_a8f0c247` (`product_id`),
  CONSTRAINT `authentication_cartitem_cart_id_fk` FOREIGN KEY (`cart_id`) REFERENCES `authentication_cart` (`id`) ON DELETE CASCADE,
  CONSTRAINT `authentication_cartitem_product_id_fk` FOREIGN KEY (`product_id`) REFERENCES `authentication_product` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `authentication_cartitem` (1 records)
--
LOCK TABLES `authentication_cartitem` WRITE;
/*!40000 ALTER TABLE `authentication_cartitem` DISABLE KEYS */;
INSERT INTO `authentication_cartitem` (`id`, `quantity`, `cart_id`, `product_id`, `has_pot`, `pot_option`) VALUES
(32, 2, 3, 44, 0, '');
/*!40000 ALTER TABLE `authentication_cartitem` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `authentication_order`
--
DROP TABLE IF EXISTS `authentication_order`;
CREATE TABLE `authentication_order` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `order_number` varchar(64) NOT NULL,
  `customer_id` int(11) DEFAULT NULL,
  `total_amount` decimal(10,2) NOT NULL DEFAULT '0.00',
  `status` varchar(50) NOT NULL DEFAULT 'Pending',
  `shipping_address` text DEFAULT NULL,
  `address` text DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `state` varchar(100) DEFAULT NULL,
  `pincode` varchar(20) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_number` (`order_number`),
  KEY `authentication_order_customer_id_b27456c5` (`customer_id`),
  CONSTRAINT `authentication_order_customer_id_fk` FOREIGN KEY (`customer_id`) REFERENCES `auth_user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `authentication_order` (1 records)
--
LOCK TABLES `authentication_order` WRITE;
/*!40000 ALTER TABLE `authentication_order` DISABLE KEYS */;
INSERT INTO `authentication_order` (`id`, `total_amount`, `created_at`, `order_number`, `customer_id`, `shipping_address`, `status`, `address`, `city`, `pincode`, `state`) VALUES
(29, 119, '2026-11-28 10:03:04.356571', 'EHAAT-20261128-A0757F', 22, 'Jiwaji university, Nagpur, Maharashtra, 440001 (Phone: 9876543210) [Email: testitmu@gmail.com]', 'Processing', 'Jiwaji university', 'Nagpur', '440001', 'Maharashtra');
/*!40000 ALTER TABLE `authentication_order` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `authentication_orderitem`
--
DROP TABLE IF EXISTS `authentication_orderitem`;
CREATE TABLE `authentication_orderitem` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `order_id` bigint(20) NOT NULL,
  `product_id` bigint(20) DEFAULT NULL,
  `quantity` int(10) unsigned NOT NULL DEFAULT 1,
  `unit_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `subtotal` decimal(10,2) NOT NULL DEFAULT '0.00',
  `has_pot` tinyint(1) NOT NULL DEFAULT 0,
  `pot_option` varchar(150) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `authentication_orderitem_order_id_40dfa53a` (`order_id`),
  KEY `authentication_orderitem_product_id_87e61c22` (`product_id`),
  CONSTRAINT `authentication_orderitem_order_id_fk` FOREIGN KEY (`order_id`) REFERENCES `authentication_order` (`id`) ON DELETE CASCADE,
  CONSTRAINT `authentication_orderitem_product_id_fk` FOREIGN KEY (`product_id`) REFERENCES `authentication_product` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `authentication_orderitem` (2 records)
--
LOCK TABLES `authentication_orderitem` WRITE;
/*!40000 ALTER TABLE `authentication_orderitem` DISABLE KEYS */;
INSERT INTO `authentication_orderitem` (`id`, `unit_price`, `quantity`, `order_id`, `product_id`, `subtotal`, `has_pot`, `pot_option`) VALUES
(28, 20, 1, 29, 40, 20, 0, ''),
(29, 20, 1, 29, 38, 20, 0, '');
/*!40000 ALTER TABLE `authentication_orderitem` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `django_admin_log`
--
DROP TABLE IF EXISTS `django_admin_log`;
CREATE TABLE `django_admin_log` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `action_time` datetime(6) NOT NULL,
  `user_id` int(11) NOT NULL,
  `content_type_id` int(11) DEFAULT NULL,
  `object_id` text DEFAULT NULL,
  `object_repr` varchar(200) NOT NULL,
  `action_flag` smallint(5) unsigned NOT NULL,
  `change_message` text NOT NULL,
  PRIMARY KEY (`id`),
  KEY `django_admin_log_content_type_id_c4bce8eb` (`content_type_id`),
  KEY `django_admin_log_user_id_c564eba6` (`user_id`),
  CONSTRAINT `django_admin_log_content_type_id_fk` FOREIGN KEY (`content_type_id`) REFERENCES `django_content_type` (`id`) ON DELETE SET NULL,
  CONSTRAINT `django_admin_log_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table `django_admin_log` has 0 records

--
-- Table structure for table `django_migrations`
--
DROP TABLE IF EXISTS `django_migrations`;
CREATE TABLE `django_migrations` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `app` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `applied` datetime(6) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `django_migrations` (37 records)
--
LOCK TABLES `django_migrations` WRITE;
/*!40000 ALTER TABLE `django_migrations` DISABLE KEYS */;
INSERT INTO `django_migrations` (`id`, `app`, `name`, `applied`) VALUES
(1, 'contenttypes', '0001_initial', '2026-10-27 11:05:35.357002'),
(2, 'auth', '0001_initial', '2026-10-27 11:05:35.380720'),
(3, 'admin', '0001_initial', '2026-10-27 11:05:35.395942'),
(4, 'admin', '0002_logentry_remove_auto_add', '2026-10-27 11:05:35.412588'),
(5, 'admin', '0003_logentry_add_action_flag_choices', '2026-10-27 11:05:35.427149'),
(6, 'contenttypes', '0002_remove_content_type_name', '2026-10-27 11:05:35.448565'),
(7, 'auth', '0002_alter_permission_name_max_length', '2026-10-27 11:05:35.460563'),
(8, 'auth', '0003_alter_user_email_max_length', '2026-10-27 11:05:35.474074'),
(9, 'auth', '0004_alter_user_username_opts', '2026-10-27 11:05:35.483440'),
(10, 'auth', '0005_alter_user_last_login_null', '2026-10-27 11:05:35.496856'),
(11, 'auth', '0006_require_contenttypes_0002', '2026-10-27 11:05:35.500521'),
(12, 'auth', '0007_alter_validators_add_error_messages', '2026-10-27 11:05:35.511262'),
(13, 'auth', '0008_alter_user_username_max_length', '2026-10-27 11:05:35.524634'),
(14, 'auth', '0009_alter_user_last_name_max_length', '2026-10-27 11:05:35.539459'),
(15, 'auth', '0010_alter_group_name_max_length', '2026-10-27 11:05:35.552360'),
(16, 'auth', '0011_update_proxy_permissions', '2026-10-27 11:05:35.562914'),
(17, 'auth', '0012_alter_user_first_name_max_length', '2026-10-27 11:05:35.576951'),
(18, 'authentication', '0001_initial', '2026-10-27 11:05:35.595752'),
(19, 'sessions', '0001_initial', '2026-10-27 11:05:35.613382'),
(20, 'authentication', '0002_role_userprofile', '2026-10-28 10:16:47.760952'),
(21, 'authentication', '0003_create_default_roles', '2026-10-28 10:16:47.765528'),
(22, 'authentication', '0004_product', '2026-10-28 10:37:12.690745'),
(23, 'authentication', '0005_phoneotp_userprofile_phone_number', '2026-10-28 12:27:28.974486'),
(24, 'authentication', '0006_passwordresetcode', '2026-10-30 12:31:00.954193'),
(25, 'authentication', '0007_remove_product_category_name', '2026-10-30 13:19:37.775886'),
(26, 'authentication', '0008_product_reorder_level_product_stock_quantity', '2026-10-31 09:42:01.246897'),
(27, 'authentication', '0009_order_orderitem', '2026-10-31 15:09:41.462957'),
(28, 'authentication', '0010_cart', '2026-11-02 04:11:27.625620'),
(29, 'authentication', '0011_cartitem', '2026-11-02 09:15:33.999154'),
(30, 'authentication', '0012_remove_passwordresetcode_user_delete_phoneotp_and_more', '2026-11-02 12:52:56.512205'),
(31, 'authentication', '0013_remove_product_in_stock_and_more', '2026-11-02 15:48:40.063858'),
(32, 'authentication', '0014_rename_order_id_order_order_number_and_more', '2026-11-03 08:19:37.466282'),
(33, 'authentication', '0015_stock', '2026-11-04 11:26:26.606396'),
(34, 'authentication', '0016_alter_cart_options_alter_cartitem_options_and_more', '2026-11-06 17:17:38.228069'),
(35, 'authentication', '0017_cartitem_has_pot_cartitem_pot_option_and_more', '2026-11-26 11:46:48.498509'),
(36, 'authentication', '0018_product_pot_option_enabled_product_price_with_pot_and_more', '2026-11-27 07:07:43.664022'),
(38, 'authentication', '0019_order_address_order_city_order_pincode_order_state_and_more', '2026-11-28 07:28:10.739683');
/*!40000 ALTER TABLE `django_migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `django_session`
--
DROP TABLE IF EXISTS `django_session`;
CREATE TABLE `django_session` (
  `session_key` varchar(40) NOT NULL,
  `session_data` longtext NOT NULL,
  `expire_date` datetime(6) NOT NULL,
  PRIMARY KEY (`session_key`),
  KEY `django_session_expire_date_a5c62663` (`expire_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `django_session` (51 records)
--
LOCK TABLES `django_session` WRITE;
/*!40000 ALTER TABLE `django_session` DISABLE KEYS */;
INSERT INTO `django_session` (`session_key`, `session_data`, `expire_date`) VALUES
('xu17p0tr8e4xnytynfwzu2ghvk8zn3yu', '.eJxVjEEKwyAQAP-y5yKim67m2HvfILtqatqiEJNT6N9LIIf2OjPMDoG3tYSt5yXMCUYwcPllwvGV6yHSk-ujqdjqusyijkSdtqt7S_l9O9u_QeFeYATtJ-SIZGO2V46CpI3lgdmjNUTe4cBZYxI2JJk0JufRSxrcRGh8hM8X3xo3rA:1xM2nW:WOJaC8K49lqlih0d9NBv1et1uXu75tmhaLT9n-7lH6s', '2026-11-11 12:30:30.088528'),
('74i5ciuhc039lxf9nuq4a2s2ac1lz8zx', '.eJxVjMsOgjAQAP9lz6YpfbIcvfsNzba7FdRAQuFk_HdDwkGvM5N5Q6J9G9PeZE0TwwAIl1-WqTxlPgQ_aL4vqizztk5ZHYk6bVO3heV1Pdu_wUhthAF6CdEZdOIiZ4-6eqctoWBkF4Qx2GKjxWJIYyyBfOTOGF2x49JzFfh8Ac0eN5w:1xMlor:E5jKzRlx8BNZKqCaufjTk4dFyKKgiaspq6RqMZpbucY', '2026-11-13 12:34:53.931121'),
('m0erkg5n3shiwag9tmp2hxffejzcivzr', '.eJxVjMsOgjAQAP9lz6YpfbIcvfsNzba7FdRAQuFk_HdDwkGvM5N5Q6J9G9PeZE0TwwAIl1-WqTxlPgQ_aL4vqizztk5ZHYk6bVO3heV1Pdu_wUhthAF6CdEZdOIiZ4-6eqctoWBkF4Qx2GKjxWJIYyyBfOTOGF2x49JzFfh8Ac0eN5w:1xMlp1:dqDBywcMiSi-ZRp860g_yiG8A2Wwmc_HlkBx0maxFF0', '2026-11-13 12:35:03.985227'),
('pu8hno3jecn7fh3dea5jgx86znjzrtif', '.eJxVjMsOgjAQAP9lz6YpfbIcvfsNzba7FdRAQuFk_HdDwkGvM5N5Q6J9G9PeZE0TwwAIl1-WqTxlPgQ_aL4vqizztk5ZHYk6bVO3heV1Pdu_wUhthAF6CdEZdOIiZ4-6eqctoWBkF4Qx2GKjxWJIYyyBfOTOGF2x49JzFfh8Ac0eN5w:1xMlpL:46AYCW65Uv2as8hoOL_3X6lIcykDmaEhXIPTNy9UCas', '2026-11-13 12:35:23.526611'),
('5c30xke69d6o7zomhr096ycnqc8dlte3', '.eJxVjEEOwiAQRe_C2hAKxRGX7nsGwjAzUjU0Ke3KeHdD0oVu_3vvv1VM-1bi3niNM6mrCur0u2HKT64d0CPV-6LzUrd1Rt0VfdCmp4X4dTvcv4OSWum1B0fCjsUIAIjFixWPgCMPAb3JyBTwzH4Ql4WtpGScHQWyAUvWqM8XF2I49w:1xMlr2:sJdpjeDF1DcuKyiqPTjmc9ba-B55nog-EP_i2PqGDrA', '2026-11-13 12:37:08.113482'),
('1jr7qg117vp5ktdj6q018x13gt542trc', '.eJxVjEEOwiAQRe_C2hAKxRGX7nsGwjAzUjU0Ke3KeHdD0oVu_3vvv1VM-1bi3niNM6mrCur0u2HKT64d0CPV-6LzUrd1Rt0VfdCmp4X4dTvcv4OSWum1B0fCjsUIAIjFixWPgCMPAb3JyBTwzH4Ql4WtpGScHQWyAUvWqM8XF2I49w:1xMlrO:kq8hRF8LCWzURW430LV93XyJG4alUMz7R1epfyEcO-w', '2026-11-13 12:37:30.567116'),
('24xpxb6qz7yfd0qv3wsdu7e95pot39oq', '.eJxVjDEOgzAMAP_iuYqSkIBh7N43IDs2hbZKJAJT1b9XSAztene6N4y0b_O4V13HRWAAZ-HyC5nSU_Nh5EH5XkwqeVsXNkdiTlvNrYi-rmf7N5ipzjBAl1rPPrE4YVTrJFBsYuqnwDjFTrBxqoi2D4GTeg5M3ro2dA57ZWzg8wUbdjgx:1xMoyZ:fIHX0obCoIOSk2hzo-r5b3iAbZn49WMz3w59LaYkl7I', '2026-11-13 15:57:07.184130'),
('h5ih93jylrqq34imk0ihzw4hzbnellnh', '.eJxVjDEOgzAMAP_iuYqSkIBh7N43IDs2hbZKJAJT1b9XSAztene6N4y0b_O4V13HRWAAZ-HyC5nSU_Nh5EH5XkwqeVsXNkdiTlvNrYi-rmf7N5ipzjBAl1rPPrE4YVTrJFBsYuqnwDjFTrBxqoi2D4GTeg5M3ro2dA57ZWzg8wUbdjgx:1xMpYv:gM0226opw7TAl-oaAg3ovZCF8KpMiyjugxcgs0acVfQ', '2026-11-13 16:34:41.585615'),
('6ealuecpk2yadwn852yp60h00z8wk6em', '.eJxVjEEOwiAQRe_C2hAKxRGX7nsGwjAzUjU0Ke3KeHdD0oVu_3vvv1VM-1bi3niNM6mrCur0u2HKT64d0CPV-6LzUrd1Rt0VfdCmp4X4dTvcv4OSWum1B0fCjsUIAIjFixWPgCMPAb3JyBTwzH4Ql4WtpGScHQWyAUvWqM8XF2I49w:1xMpZE:BRu40UnCUL7cbr7FZhiLuWhuMlzFE_SOacGiZl42CpM', '2026-11-13 16:35:00.755986'),
('41qvtu88x4iei8x2hkkza4bjzsqpdcrr', '.eJxVjDEOgzAMAP_iuYqSkIBh7N43IDs2hbZKJAJT1b9XSAztene6N4y0b_O4V13HRWAAZ-HyC5nSU_Nh5EH5XkwqeVsXNkdiTlvNrYi-rmf7N5ipzjBAl1rPPrE4YVTrJFBsYuqnwDjFTrBxqoi2D4GTeg5M3ro2dA57ZWzg8wUbdjgx:1xN33z:tntEHtAu1Wr_aC1YtQryiArL8xA7FW_ZNuyWZ78YngM', '2026-11-14 06:59:39.644187'),
('fv4finkcbo79mqrsk7jr0re5dye1x27f', '.eJxVjDEOgzAMAP_iuYqSkIBh7N43IDs2hbZKJAJT1b9XSAztene6N4y0b_O4V13HRWAAZ-HyC5nSU_Nh5EH5XkwqeVsXNkdiTlvNrYi-rmf7N5ipzjBAl1rPPrE4YVTrJFBsYuqnwDjFTrBxqoi2D4GTeg5M3ro2dA57ZWzg8wUbdjgx:1xN337:Ty4C0rD4i4_y7Of7XVjiuNY-uaKc1a0PIjkz3kE15DE', '2026-11-14 06:58:45.433678'),
('ag9pyif390f45oda0ftpr6vtop7z8z7b', '.eJxVjDkOwjAQAP-yNbI2vnKU9Lwh2sPBAeRIcVIh_o4ipYB2ZjRvGGnf8rjXtI6zwgANwuUXMskzlcPog8p9MbKUbZ3ZHIk5bTW3RdPrerZ_g0w1wwChE69q1fqUvLUoMTihGHsXUFplJ-wZ1RGjjU3bK2MITTdNQkjcOvh8AQgkOEA:1xNjfk:tEZ6-SlP0gvlfBJ5_Ja6mQQALPEPgTKA65vuU3aoBHk', '2026-11-16 04:29:28.843855'),
('51x79ubkcsjsnkqbl7ksn8ernygvwg9c', 'e30:1xNrhc:MdLleHSITnMdjjg1Y1Zfd8bJqaxS6WgqDH66GkEqWr8', '2026-11-16 13:03:56.091053'),
('qose8d7akb5ltujqyldk7n5yyfhyax3b', 'e30:1xNrhc:MdLleHSITnMdjjg1Y1Zfd8bJqaxS6WgqDH66GkEqWr8', '2026-11-16 13:03:56.104767'),
('14gjuvw1le3eveue5rlvlvnqwewh3tar', '.eJxVjEEKwyAQAP-y5yIaoq459t43yLqrNW0xEJNT6d9LIIf2OjPMGyLtW417z2ucBSYwGi6_MBE_czuMPKjdF8VL29Y5qSNRp-3qtkh-Xc_2b1CpV5jAF1M4pNF7ZDTWERuNQciK8xr1kENxMiI5T0asGG_JSWAkHoIwEny-A0M4TQ:1xQ5MT:P5-lq5dKV0tQX8xq94LlsraVont_pnhmPBjQmjCJz2U', '2026-11-22 16:03:17.197744'),
('cbbf2x90o2yy4nrmvptidqk7n9xsyacs', '.eJxVjEEKwyAQAP-y5yIaoq459t43yLqrNW0xEJNT6d9LIIf2OjPMGyLtW417z2ucBSYwGi6_MBE_czuMPKjdF8VL29Y5qSNRp-3qtkh-Xc_2b1CpV5jAF1M4pNF7ZDTWERuNQciK8xr1kENxMiI5T0asGG_JSWAkHoIwEny-A0M4TQ:1xQ5YQ:grGh1BC5tK21t9LawlbGaqiC3WI34NKJwsulGmH89pE', '2026-11-22 16:15:38.067080'),
('sclyzmcayad08x10elz5xzrfn3m1kwv5', '.eJxVjEEKwyAQAP-y5yIaoq459t43yLqrNW0xEJNT6d9LIIf2OjPMGyLtW417z2ucBSYwGi6_MBE_czuMPKjdF8VL29Y5qSNRp-3qtkh-Xc_2b1CpV5jAF1M4pNF7ZDTWERuNQciK8xr1kENxMiI5T0asGG_JSWAkHoIwEny-A0M4TQ:1xQ5Yy:n8KwkfjYshVerxTL7VuyA-NgtncwbGufYO2smDHHZFw', '2026-11-22 16:16:12.963494'),
('vz7lry7mlz457yji2loxqkghm900po9b', '.eJxVjDEOgzAMAP_iuYoMDU7C2J03INsxhbYCicBU9e8VEkO73p3uDT3v29jvxdZ-ytBCVcPlFwrr0-bD5AfP98XpMm_rJO5I3GmL65Zsr9vZ_g1GLiO0oEwxEDdoxDmlRgZCw4qi-msj6uuEw6CeokgIPpFnyxhZYgpoNSp8vgmPOBE:1xQTNk:xIaLFvJpmNt5cI5CPNN7BVBuqi4gYX2GGeL0wukZ__s', '2026-11-23 17:42:12.230259'),
('efcrias7y21mc23xipqdg1nb2xpyi2k2', '.eJxVjDEOgzAMAP_iuYoMDU7C2J03INsxhbYCicBU9e8VEkO73p3uDT3v29jvxdZ-ytBCVcPlFwrr0-bD5AfP98XpMm_rJO5I3GmL65Zsr9vZ_g1GLiO0oEwxEDdoxDmlRgZCw4qi-msj6uuEw6CeokgIPpFnyxhZYgpoNSp8vgmPOBE:1xQTNk:xIaLFvJpmNt5cI5CPNN7BVBuqi4gYX2GGeL0wukZ__s', '2026-11-23 17:42:12.679935'),
('1tn8yr6734bg1rjyk0i42qdn1tra0kww', '.eJxVjEEKwyAQAP-y5yIaoq459t43yLqrNW0xEJNT6d9LIIf2OjPMGyLtW417z2ucBSYwGi6_MBE_czuMPKjdF8VL29Y5qSNRp-3qtkh-Xc_2b1CpV5jAF1M4pNF7ZDTWERuNQciK8xr1kENxMiI5T0asGG_JSWAkHoIwEny-A0M4TQ:1xQTNk:aaaEVqzZPogKtrlOpQIxlExCBtoWzX0JixKVc8wcQFc', '2026-11-23 17:42:12.759796'),
('9i3arq88migsoz3k8kyta6b1jjj752wn', '.eJxVjDEOgzAMAP_iuYqCU5KYsTtvQLYTGtoKJAJT1b9XSAztene6Nwy8b2XYa16HKUEHjYPLLxTWZ54Pkx483xejy7ytk5gjMaetpl9Sft3O9m9QuBboICs50qw5tDQGa5MXDSqOtCXyESWOCa8e0WNqnEOMLEjWYhsYhRU-XxKHN9g:1xQU3W:aopPlXQffEjzLJZoSKuDfVo8Bdi-_uHAz_qLWS_qqp8', '2026-11-23 18:25:22.660300'),
('wxczq4on0conzqxmd49dzb0ifag0z7xh', '.eJxVjDEOgzAMAP_iuYqCU5KYsTtvQLYTGtoKJAJT1b9XSAztene6Nwy8b2XYa16HKUEHjYPLLxTWZ54Pkx483xejy7ytk5gjMaetpl9Sft3O9m9QuBboICs50qw5tDQGa5MXDSqOtCXyESWOCa8e0WNqnEOMLEjWYhsYhRU-XxKHN9g:1xQU3X:eQnpBgbo4d93AQrA39cxlkaXJFLmm85cIhfOAiQ8dZs', '2026-11-23 18:25:23.154426'),
('425yk5unmt3grph2iacm5v9172n4ookl', '.eJxVjEEKwyAQAP-y5yIaoq459t43yLqrNW0xEJNT6d9LIIf2OjPMGyLtW417z2ucBSYwGi6_MBE_czuMPKjdF8VL29Y5qSNRp-3qtkh-Xc_2b1CpV5jAF1M4pNF7ZDTWERuNQciK8xr1kENxMiI5T0asGG_JSWAkHoIwEny-A0M4TQ:1xQU3X:Sg_xnQ8HPwn9XJUd7OR3IWJAKcjkxnTL72eaoE4QGXA', '2026-11-23 18:25:23.247919'),
('cu5gr1yke6wndgf35vdhqakr17trn9r1', 'eyJjYXJ0X2lkIjo1fQ:1xQoiM:TXLUjx1Wr2_ZnMVW6slLy63km3JnVkYC7d54B289Ryo', '2026-11-24 16:28:54.174777'),
('l4k2dqnnk91f1q5m92cw6p0axcrv26nb', '.eJxVjEEOgyAQAP-y54aAEVg89t43mGUXiq3BRPTU9O-NjRevM5P5ANO6jZPAUPd5vsFI-1bGvaX1D8FouMBI_E71MPKi-lwUL3Vbp6iORJ22qcciab6f7WVQqBUYwGeTOcTee2Q01hEbjUHIivMadZdCdtIjOU9GrBhvyUlgJO6CMBJ8f7LZPYg:1xQpGD:9v1IjEdt3W9zCScxC-Ri2eoL5KBEyyiw9BppN6zMfrc', '2026-11-24 17:03:53.438233'),
('s3hss254s4jfzesgk5ufx3mhej5y04ev', 'eyJjYXJ0X2lkIjo4fQ:1xWWnP:rT9vMZrYSZB22aD-GCvj6OdK3Ol9msykAxI7fqVsQaY', '2026-12-10 10:33:43.520460'),
('unxcd786vr6uxmprnmegscq3ff51n8s1', '.eJxVjDEOgzAMAP_iuYpiRBKHsXvfEBk7NLQVSBAm1L9XVCysd6fbQXipaVTosLlB4q2WtK15-SNACxfYs7zzdBh98fScjcxTXcbeHIk57Woes-bP_Wwvg8JrgQ7CgIPEvg2BhNB5FrQUlZ36YMk2OQ5eW2IfGNUpBsdeoxBLE1WI4fsDwEM8MA:1xWZ51:T6wpqOFlcBJwfJo16jUT--xlixbdeSOHHqNQ6ovh780', '2026-12-10 13:00:03.396847'),
('4pav6m40x4oid8jq2e3w4qthr84r0z7l', 'eyJjYXJ0X2lkIjoxNH0:1xWp5w:Q8eYwKPI_jBoLshw5lvo8xkcrxAP6xviNX2z0NlNvYQ', '2026-12-11 06:06:04.522014'),
('hzm4unv0a06zpg2zqltjwbyz385k89oq', '.eJxVjEEOwiAQAP-yZ0OgwAo9eu8bmoUFqRpISnsy_t006UGvM5N5w0z7Vua9p3VeGEZQDi6_MFB8pnoYflC9NxFb3dYliCMRp-1iapxet7P9GxTqBUag6KxP0cmkHYVBSY1XtspL1hhNViZqlTEP3hKhcTooJJ-yDWgtITN8vgM7OAs:1xWusn:eo0HYjTVcFKeEV9p_VAmXy7aRmh1XAIQI2YojapQ0hU', '2026-12-11 12:16:53.851246'),
('euectamp151nddpypct1fcj93rkfsmsi', 'e30:1xWv00:VIIvnoKFXE15XLA9xeZ1YTsk8ywN3uSfK_mO0Vu_abw', '2026-12-11 12:24:20.110465'),
('40fc82xtvueri03fjsuhqmutqr8gcl4u', 'e30:1xWv09:pTx02-mjVXi-A7LUn5nigb3DXD3fmaQf48fsvb8r41c', '2026-12-11 12:24:29.955303'),
('zv6tb5ed6f1v7qvrhvb5wy7tgaukkfw4', 'e30:1xWv2o:SkbE-shz3FnSP0W1zitIQZKv7gPjPLUXEP-JOUetBpM', '2026-12-11 12:27:14.537966'),
('6ed6povmde0kfxl5xuz2myhmzmgr9tzq', 'e30:1xWv46:w6A6jwWZiCJGiByDu6rsOOkydOy8zzRell0zkkm37pc', '2026-12-11 12:28:34.025031'),
('5g0fixsxq3dvm2yh246uqqwzwhgdp9cu', '.eJxVjEEOwiAQAP-yZ0OgwAo9eu8bmoUFqRpISnsy_t006UGvM5N5w0z7Vua9p3VeGEZQDi6_MFB8pnoYflC9NxFb3dYliCMRp-1iapxet7P9GxTqBUag6KxP0cmkHYVBSY1XtspL1hhNViZqlTEP3hKhcTooJJ-yDWgtITN8vgM7OAs:1xWz8l:ZL7QkbNCtqW3VNtOT7qzF8xFmLP2_uPFB2OWSWUP69k', '2026-12-11 16:49:39.451302'),
('s1y0ux26i4m27wa07vmn5us815b8ygag', '.eJxVjEEOwiAQAP-yZ0OgwAo9eu8bmoUFqRpISnsy_t006UGvM5N5w0z7Vua9p3VeGEZQDi6_MFB8pnoYflC9NxFb3dYliCMRp-1iapxet7P9GxTqBUag6KxP0cmkHYVBSY1XtspL1hhNViZqlTEP3hKhcTooJJ-yDWgtITN8vgM7OAs:1xWz9N:Y1M0LoKu7kbUwHtr8JsDC4yIjtxtjZmZL2gI6h-JMj0', '2026-12-11 16:50:17.568080'),
('xvxyjox2cu0gkw4a41obr4hhvkrny0w5', '.eJxVjMsKwjAQAP9lzxLMe9Oj935D2CRbU5UUmvYk_rsUetDrzDBviLRvNe6d1zgXGEAGuPzCRPnJ7TDlQe2-iLy0bZ2TOBJx2i7GpfDrdrZ_g0q9wgD6aix7REfOSXKOcyFCDF5byiVbGSQ5PSlOmK1hgyroyVMKhMYX5eHzBQGaN_Y:1xWz9P:441u8tn2FluPutftyiqAmx1vA8vbSPucDEy3P8q-w3g', '2026-12-11 16:50:19.231735'),
('f484vtcx00f3nshlflim7u73y589zquc', '.eJxVjEEKwyAQAP-y5yIaoq459t43yLqrNW0xEJNT6d9LIIf2OjPMGyLtW417z2ucBSYwGi6_MBE_czuMPKjdF8VL29Y5qSNRp-3qtkh-Xc_2b1CpV5jAF1M4pNF7ZDTWERuNQciK8xr1kENxMiI5T0asGG_JSWAkHoIwEny-A0M4TQ:1xWz9Q:jqhb2q_At1WMm8vWJr-0PV7F7Tu8FfOsh_qufTnovGY', '2026-12-11 16:50:20.145394'),
('tdpjcvwvvgpfclxytsa74jnxm7yebtgl', '.eJxVjEEKwyAQAP-y5yIaoq459t43yLqrNW0xEJNT6d9LIIf2OjPMGyLtW417z2ucBSYwGi6_MBE_czuMPKjdF8VL29Y5qSNRp-3qtkh-Xc_2b1CpV5jAF1M4pNF7ZDTWERuNQciK8xr1kENxMiI5T0asGG_JSWAkHoIwEny-A0M4TQ:1xWzni:nodc7pJjN5Uji5y7-eRXhRzC0OMmBeN4pRk2P1M7Ky8', '2026-12-11 17:31:58.924278'),
('mpo9vvmuazi9i0fcpmid7906ijg5841u', '.eJxVjEEKwyAQAP-y5yIaoq459t43yLqrNW0xEJNT6d9LIIf2OjPMGyLtW417z2ucBSYwGi6_MBE_czuMPKjdF8VL29Y5qSNRp-3qtkh-Xc_2b1CpV5jAF1M4pNF7ZDTWERuNQciK8xr1kENxMiI5T0asGG_JSWAkHoIwEny-A0M4TQ:1xWznj:mALGiUkZYeMGQyQm6x10_zHOM6fbM-QKBgEIfBoWR1U', '2026-12-11 17:31:59.129052'),
('i1co52gvpqi0k1qgg5ssied0scl2l159', '.eJxVjEEKwyAQAP-y5yIaoq459t43yLqrNW0xEJNT6d9LIIf2OjPMGyLtW417z2ucBSYwGi6_MBE_czuMPKjdF8VL29Y5qSNRp-3qtkh-Xc_2b1CpV5jAF1M4pNF7ZDTWERuNQciK8xr1kENxMiI5T0asGG_JSWAkHoIwEny-A0M4TQ:1xXCX7:FPTqimK4xTBWt4iTw5uAAwBD5CdRTTJsT4EFzdw0zW0', '2026-12-12 07:07:41.911182'),
('2mz30uo86806i3m2a9ddipuo0tz1rvff', '.eJxVjEEOwiAQAP-yZ0OgwAo9eu8bmoUFqRpISnsy_t006UGvM5N5w0z7Vua9p3VeGEZQDi6_MFB8pnoYflC9NxFb3dYliCMRp-1iapxet7P9GxTqBUag6KxP0cmkHYVBSY1XtspL1hhNViZqlTEP3hKhcTooJJ-yDWgtITN8vgM7OAs:1xXCXP:8sU6JhMCJTAzZHtCcASjGl0wc7YlHRATR3I_wBllvhw', '2026-12-12 07:07:59.647829'),
('jyp0pujtj8wsnegav6hzf1ruow96i3ef', '.eJxVjEEOwiAQAP-yZ0OgwAo9eu8bmoUFqRpISnsy_t006UGvM5N5w0z7Vua9p3VeGEZQDi6_MFB8pnoYflC9NxFb3dYliCMRp-1iapxet7P9GxTqBUag6KxP0cmkHYVBSY1XtspL1hhNViZqlTEP3hKhcTooJJ-yDWgtITN8vgM7OAs:1xXCYD:sL-LlvbWgLaNtJ4FcGuutkWYXYeTPNY2lU-Fj5UGaX4', '2026-12-12 07:08:49.567570'),
('qhmw77ixi7h906q3nv0zbrjmoossiizo', '.eJxVjEEOwiAQAP-yZ0OgwAo9eu8bmoUFqRpISnsy_t006UGvM5N5w0z7Vua9p3VeGEZQDi6_MFB8pnoYflC9NxFb3dYliCMRp-1iapxet7P9GxTqBUag6KxP0cmkHYVBSY1XtspL1hhNViZqlTEP3hKhcTooJJ-yDWgtITN8vgM7OAs:1xXCYO:rd7bxYGRxe6J1-LPwt6d_Vn_6_Y6Ugy1OSSJTGfBLmM', '2026-12-12 07:09:00.517560'),
('m12yrl53zf8auvkkrtvnrw578xv2tao4', '.eJxVjEEOwiAQAP-yZ0OgwAo9eu8bmoUFqRpISnsy_t006UGvM5N5w0z7Vua9p3VeGEZQDi6_MFB8pnoYflC9NxFb3dYliCMRp-1iapxet7P9GxTqBUag6KxP0cmkHYVBSY1XtspL1hhNViZqlTEP3hKhcTooJJ-yDWgtITN8vgM7OAs:1xXCYf:LqJC64NdfnENW29-4DCZLAlh1iCnO73bUSFUXUMJcNI', '2026-12-12 07:09:17.017220'),
('4yj5eqc8itdfz9pps1cawrl0bmtkgj7e', 'e30:1xXCiD:J_-1f8Hx0k12KscdpMrkgRwuvkQEutFSVtQnKeJaH-I', '2026-12-12 07:19:09.740280'),
('58irpnih32csxtb9u4nsdqmy08ify36c', '.eJxVjEEKwyAQAP-y5yIaoq459t43yLqrNW0xEJNT6d9LIIf2OjPMGyLtW417z2ucBSYwGi6_MBE_czuMPKjdF8VL29Y5qSNRp-3qtkh-Xc_2b1CpV5jAF1M4pNF7ZDTWERuNQciK8xr1kENxMiI5T0asGG_JSWAkHoIwEny-A0M4TQ:1xXClO:CRcpP34CtVHklarXAWDjWhZ7gxzkVJBb5Aigq38vHS4', '2026-12-12 07:22:26.156250'),
('0zhn5w0ov8g5iuppf1ur55877sbauaz4', '.eJxVjEEOwiAQAP-yZ0OgwAo9eu8bmoUFqRpISnsy_t006UGvM5N5w0z7Vua9p3VeGEZQDi6_MFB8pnoYflC9NxFb3dYliCMRp-1iapxet7P9GxTqBUag6KxP0cmkHYVBSY1XtspL1hhNViZqlTEP3hKhcTooJJ-yDWgtITN8vgM7OAs:1xXD6Y:0p2CtBhkgCkD3JsPcypZkJRULNk3_uKRGGpUtNtb3mM', '2026-12-12 07:44:18.594100'),
('in0u5sqte4kkoicorm2bfv9oydjx8687', '.eJxVjEEOwiAQAP-yZ0NYChR69O4byAKLVA1NSnsy_t006UGvM5N5Q6B9q2HvvIY5wwQo4fILI6Unt8PkB7X7ItLStnWO4kjEabu4LZlf17P9G1TqFSYwibXD0VljNCuHUkUtDTlJPilftFa2FMaYB-nROp9GFdlKGtDmrNHD5wvb0jcU:1xXEye:ThtF2tCHWYPfT-WAPGpxfprxHXe24OhaycaxrrWY8oc', '2026-12-12 09:44:16.591208'),
('15ve8d82ran1p12791kjysenpdzp9koe', '.eJxVjLsOwjAMAP_FM4rquE3ijux8Q5XELi2gROpjQvw7qtQB1rvTvWGI-zYN-6rLMAv0gAEuvzDF_NRyGHnEcq8m17ItczJHYk67mlsVfV3P9m8wxXWCHpyzCRvreVTLnBGxG8UlJc8-WAzeNXFkypJIW_YUmLRrvUqKHaEwfL7nXzdp:1xXEyf:Y9Jk94R-DU3kuHfgQiiw4h8t4h6j28eX4l060fU8CaU', '2026-12-12 09:44:17.297529'),
('k7gd8582l9q9y8atpvfxosh6yy82849b', '.eJxVjEEOwiAQAP-yZ0NYChR69O4byAKLVA1NSnsy_t006UGvM5N5Q6B9q2HvvIY5wwQo4fILI6Unt8PkB7X7ItLStnWO4kjEabu4LZlf17P9G1TqFSYwibXD0VljNCuHUkUtDTlJPilftFa2FMaYB-nROp9GFdlKGtDmrNHD5wvb0jcU:1xXF3x:SnPVo4HJi_xdu_d-ZC-IMTYhf_B72Fh6jQn-z9-b6Cg', '2026-12-12 09:49:45.680197'),
('5lfyu6wi8v0skra3u1htlo2muigvna57', '.eJxVjLsOwjAMAP_FM4ogDyftyM43VI7tkAJqpaadEP-OKnWA9e50bxhoW-uwNV2GUaAHa-H0CzPxU6fdyIOm-2x4ntZlzGZPzGGbuc2ir-vR_g0qtQo9BNHiSuy4CDmP50A2Ru8E2buokROnkpGZulJEU8CLChIhJySMmuHzBTC-OXY:1xXKYB:OttGt0I4Xpb-MMSR1Ygyd2cU1TYaUv1SijajxCgA_pM', '2026-12-12 15:41:19.352709');
/*!40000 ALTER TABLE `django_session` ENABLE KEYS */;
UNLOCK TABLES;

-- ============================================================
-- End of database export
SET FOREIGN_KEY_CHECKS = 1;
/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
-- ============================================================
